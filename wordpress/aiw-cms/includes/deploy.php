<?php
/**
 * Tells the website when content changes, at the end of the request that saved it:
 *  - Instant publishing (Website URL + secret set): POST {Website URL}/api/revalidate — live in seconds.
 *  - Vercel Deploy Hook: a full rebuild, when Business details change (the WhatsApp number and
 *    social links are built into the site's scripts), or whenever the website does not accept the instant update.
 */

if (!defined('ABSPATH')) exit;

const AIW_CONTENT_TYPES = ['aiw_product', 'aiw_collection', 'post', 'aiw_page', 'aiw_project'];

$GLOBALS['aiw_changed'] = ['content' => false, 'business' => false];

function aiw_mark_changed(string $what = 'content'): void {
    $GLOBALS['aiw_changed'][$what] = true;
}

function aiw_instant_ready(): bool {
    return (bool) (aiw_option('aiw_website', 'frontend_url') && aiw_option('aiw_website', 'revalidate_secret'));
}

add_action('shutdown', function () {
    $changed = $GLOBALS['aiw_changed'];
    if (!$changed['content'] && !$changed['business']) return;

    // Answer the editor first, then talk to the website (where the server supports it).
    if (function_exists('fastcgi_finish_request')) fastcgi_finish_request();

    $instant = false;
    if (aiw_instant_ready()) {
        $res = wp_remote_post(rtrim(aiw_option('aiw_website', 'frontend_url'), '/') . '/api/revalidate', [
            'timeout' => 10,
            'headers' => ['x-cms-secret' => aiw_option('aiw_website', 'revalidate_secret')],
        ]);
        $instant = !is_wp_error($res) && wp_remote_retrieve_response_code($res) === 200;
    }
    // Rebuild when Business details change, or whenever the website did not accept the instant update
    // (e.g. CMS_REVALIDATE_SECRET not set in Vercel yet), so a change is never left unpublished.
    $hook = aiw_option('aiw_website', 'deploy_hook');
    if ($hook && ($changed['business'] || !$instant)) {
        wp_remote_post($hook, ['timeout' => 10]);
    }
});

add_action('transition_post_status', function ($new, $old, $post) {
    if (in_array($post->post_type, AIW_CONTENT_TYPES, true) && ($new === 'publish' || $old === 'publish')) aiw_mark_changed();
}, 10, 3);

$aiw_meta_changed = function ($meta_id, $post_id, $key) {
    if (str_starts_with((string) $key, 'aiw_') && get_post_status($post_id) === 'publish') aiw_mark_changed();
};
add_action('updated_post_meta', $aiw_meta_changed, 10, 3);
add_action('added_post_meta', $aiw_meta_changed, 10, 3);

add_action('update_option_aiw_business', fn() => aiw_mark_changed('business'));
add_action('edit_attachment', fn() => aiw_mark_changed());

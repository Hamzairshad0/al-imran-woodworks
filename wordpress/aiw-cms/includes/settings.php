<?php
/**
 * Settings → Business details (contact facts shown on the site) and Settings → Website (headless wiring).
 */

if (!defined('ABSPATH')) exit;

function aiw_business_fields(): array {
    return [
        'email' => ['label' => 'Email', 'help' => 'Leave empty if not published.'],
        'phone' => ['label' => 'Phone'],
        'address' => ['label' => 'Street address'],
        'opening_hours' => ['label' => 'Opening hours'],
        'whatsapp_number' => ['label' => 'WhatsApp number', 'help' => 'International format, e.g. +923014207829. Empty = the number built into the website.'],
        'instagram_url' => ['label' => 'Instagram URL'],
        'instagram_handle' => ['label' => 'Instagram handle'],
        'facebook_url' => ['label' => 'Facebook URL'],
        'facebook_handle' => ['label' => 'Facebook name'],
    ];
}

function aiw_website_fields(): array {
    return [
        'frontend_url' => ['label' => 'Website URL', 'help' => 'e.g. https://al-imran-woodworks.vercel.app — visitors to the WordPress front end are sent here, and content changes are announced to it.'],
        'revalidate_secret' => ['label' => 'Instant publishing secret', 'help' => 'Copy this into Vercel → Settings → Environment Variables as CMS_REVALIDATE_SECRET, then redeploy once. Content changes then go live within seconds.'],
        'deploy_hook' => ['label' => 'Vercel Deploy Hook URL', 'help' => 'Vercel → Project → Settings → Git → Deploy Hooks. Rebuilds the site after Business details change (and after any change while instant publishing is not set up).'],
    ];
}

add_action('admin_init', function () {
    register_setting('aiw_business', 'aiw_business', ['type' => 'array', 'sanitize_callback' => fn($v) => array_map('sanitize_text_field', (array) $v)]);
    register_setting('aiw_website', 'aiw_website', ['type' => 'array', 'sanitize_callback' => function ($v) {
        $v = (array) $v;
        return [
            'frontend_url' => esc_url_raw($v['frontend_url'] ?? ''),
            'revalidate_secret' => preg_replace('/[^A-Za-z0-9_-]/', '', (string) ($v['revalidate_secret'] ?? '')),
            'deploy_hook' => esc_url_raw($v['deploy_hook'] ?? ''),
        ];
    }]);
    // A random secret is created once, so instant publishing only needs copying it into Vercel.
    $site = (array) get_option('aiw_website', []);
    if (empty($site['revalidate_secret'])) {
        $site['revalidate_secret'] = wp_generate_password(32, false);
        update_option('aiw_website', $site);
    }
});

add_action('admin_menu', function () {
    add_options_page('Business details', 'Business details', 'manage_options', 'aiw-business', fn() => aiw_render_options('aiw_business', 'Business details', aiw_business_fields()));
    add_options_page('Website', 'Website (headless)', 'manage_options', 'aiw-website', fn() => aiw_render_options('aiw_website', 'Website (headless)', aiw_website_fields()));
});

function aiw_render_options(string $option, string $title, array $fields): void {
    $values = (array) get_option($option, []);
    echo '<div class="wrap"><h1>' . esc_html($title) . '</h1><form method="post" action="options.php">';
    settings_fields($option);
    echo '<table class="form-table"><tbody>';
    foreach ($fields as $key => $def) {
        printf(
            '<tr><th scope="row"><label for="%1$s-%2$s">%3$s</label></th><td><input type="text" class="regular-text" id="%1$s-%2$s" name="%1$s[%2$s]" value="%4$s">%5$s</td></tr>',
            esc_attr($option), esc_attr($key), esc_html($def['label']), esc_attr($values[$key] ?? ''),
            empty($def['help']) ? '' : '<p class="description">' . esc_html($def['help']) . '</p>'
        );
    }
    echo '</tbody></table>';
    submit_button();
    echo '</form></div>';
}

function aiw_option(string $option, string $key): ?string {
    $v = trim((string) (((array) get_option($option, []))[$key] ?? ''));
    return $v === '' ? null : $v;
}

// Headless: the WordPress front end is not the website. Send visitors to the real site.
add_action('template_redirect', function () {
    $url = aiw_option('aiw_website', 'frontend_url');
    if ($url && !is_admin() && !wp_doing_ajax() && !(defined('REST_REQUEST') && REST_REQUEST)) {
        wp_redirect($url, 302);
        exit;
    }
});

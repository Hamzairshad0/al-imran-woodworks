<?php
/**
 * Tools → Al-Imran import: loads the website's current content (scripts/cms-export-seed.mjs output)
 * into WordPress. Existing records (matched by slug) are skipped unless "overwrite" is ticked.
 */

if (!defined('ABSPATH')) exit;

add_action('admin_menu', function () {
    add_management_page('Al-Imran import', 'Al-Imran import', 'manage_options', 'aiw-import', 'aiw_import_page');
});

function aiw_import_page(): void {
    echo '<div class="wrap"><h1>Import website content</h1>';
    if (isset($_POST['aiw_import_nonce']) && wp_verify_nonce($_POST['aiw_import_nonce'], 'aiw_import') && current_user_can('manage_options')) {
        $raw = !empty($_FILES['seed']['tmp_name']) ? file_get_contents($_FILES['seed']['tmp_name']) : '';
        $seed = json_decode((string) $raw, true);
        if (!is_array($seed) || !isset($seed['products'])) {
            echo '<div class="notice notice-error"><p>That file is not a seed export.</p></div>';
        } else {
            $stats = aiw_import($seed, !empty($_POST['overwrite']));
            echo '<div class="notice notice-success"><p>' . esc_html(aiw_import_summary($stats)) . '</p></div>';
        }
    }
    echo '<p>Upload the JSON made by <code>node scripts/cms-export-seed.mjs &gt; cms-seed.json</code> in the website repository.</p>';
    echo '<form method="post" enctype="multipart/form-data">';
    wp_nonce_field('aiw_import', 'aiw_import_nonce');
    echo '<p><input type="file" name="seed" accept="application/json,.json" required></p>';
    echo '<p><label><input type="checkbox" name="overwrite" value="1"> Overwrite records that already exist (loses edits made in WordPress)</label></p>';
    submit_button('Import');
    echo '</form></div>';
}

function aiw_import_summary(array $s): string {
    return sprintf('Created %d, updated %d, skipped %d (already present).', $s['created'], $s['updated'], $s['skipped']);
}

function aiw_upsert(string $type, string $slug, array $post, bool $overwrite, array &$stats): ?int {
    $existing = get_posts(['post_type' => $type, 'name' => $slug, 'post_status' => 'any', 'numberposts' => 1]);
    if ($existing && !$overwrite) {
        $stats['skipped']++;
        return null;
    }
    $post += ['post_type' => $type, 'post_name' => $slug, 'post_status' => 'publish'];
    if ($existing) $post['ID'] = $existing[0]->ID;
    $id = wp_insert_post(wp_slash($post), true);
    if (is_wp_error($id)) return null;
    $stats[$existing ? 'updated' : 'created']++;
    return $id;
}

function aiw_set_base(int $id, array $record): void {
    update_post_meta($id, '_aiw_base', wp_slash(wp_json_encode($record, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)));
}

function aiw_import(array $seed, bool $overwrite = false): array {
    $stats = ['created' => 0, 'updated' => 0, 'skipped' => 0];

    $business = (array) get_option('aiw_business', []);
    $map = ['email' => 'email', 'phone' => 'phone', 'address' => 'address', 'openingHours' => 'opening_hours', 'whatsappNumber' => 'whatsapp_number',
        'instagramUrl' => 'instagram_url', 'instagramHandle' => 'instagram_handle', 'facebookUrl' => 'facebook_url', 'facebookHandle' => 'facebook_handle'];
    foreach ($map as $json => $key) {
        if (($overwrite || empty($business[$key])) && !empty($seed['business'][$json])) $business[$key] = $seed['business'][$json];
    }
    update_option('aiw_business', $business);

    $cf = aiw_collection_fields();
    foreach ($seed['categories'] ?? [] as $i => $c) {
        $id = aiw_upsert('aiw_collection', $c['slug'], ['post_title' => $c['name'], 'menu_order' => $i], $overwrite, $stats);
        if (!$id) continue;
        aiw_set($id, 'nav_label', $cf['nav_label'], $c['navLabel'] ?? null);
        aiw_set($id, 'intro', $cf['intro'], $c['intro'] ?? null);
        aiw_set($id, 'seo_title', $cf['seo_title'], $c['seo']['title'] ?? null);
        aiw_set($id, 'seo_description', $cf['seo_description'], $c['seo']['description'] ?? null);
        aiw_set_base($id, $c); // ranges and styles offered in the product editor
    }

    $pf = aiw_product_fields();
    $map = ['category' => 'category', 'kind' => 'kind', 'model_number' => 'modelNumber', 'subcategory' => 'subcategory', 'styles' => 'styles',
        'short_description' => 'shortDescription', 'description' => 'description', 'features' => 'features', 'variations' => 'variations',
        'customisation' => 'customisation', 'material' => 'material', 'finish' => 'finish', 'lead_time' => 'leadTime', 'warranty' => 'warranty',
        'featured' => 'featured', 'related' => 'related'];
    foreach ($seed['products'] ?? [] as $i => $p) {
        $id = aiw_upsert('aiw_product', $p['slug'], ['post_title' => $p['name'], 'menu_order' => $i], $overwrite, $stats);
        if (!$id) continue;
        foreach ($map as $key => $json) aiw_set($id, $key, $pf[$key], $p[$json] ?? null);
        aiw_set($id, 'seo_title', $pf['seo_title'], $p['seo']['title'] ?? null);
        aiw_set($id, 'seo_description', $pf['seo_description'], $p['seo']['description'] ?? null);
        aiw_set_base($id, $p);
    }

    $af = aiw_post_fields();
    foreach ($seed['articles'] ?? [] as $i => $a) {
        $id = aiw_upsert('post', $a['slug'], [
            'post_title' => $a['title'],
            'post_content' => aiw_sections_to_blocks($a['sections'] ?? []),
            'post_excerpt' => $a['dek'] ?? '',
            'post_date' => ($a['date'] ?? gmdate('Y-m-d')) . ' 09:00:00',
            'menu_order' => $i, // keeps the website's order among posts with the same date
        ], $overwrite, $stats);
        if (!$id) continue;
        if (!empty($a['category'])) wp_set_post_categories($id, [(int) (term_exists($a['category'], 'category')['term_id'] ?? wp_insert_term($a['category'], 'category')['term_id'])]);
        aiw_set($id, 'dek', $af['dek'], $a['dek'] ?? null);
        aiw_set($id, 'related', $af['related'], $a['related'] ?? []);
        aiw_set_base($id, $a);
    }

    // Site pages: fill empty fields with the website's current wording (photos stay empty = website's own,
    // previewed in the editor from the stored defaults). Pages may already exist, created empty on first admin visit.
    foreach ($seed['pages'] ?? [] as $slug => $values) {
        if (!isset(AIW_PAGES[$slug]) || !is_array($values)) continue;
        $existing = get_posts(['post_type' => 'aiw_page', 'name' => $slug, 'post_status' => 'any', 'numberposts' => 1]);
        $id = $existing ? $existing[0]->ID : wp_insert_post(wp_slash(['post_type' => 'aiw_page', 'post_name' => $slug, 'post_title' => AIW_PAGES[$slug], 'post_status' => 'publish', 'menu_order' => array_search($slug, array_keys(AIW_PAGES), true)]));
        if (!$id || is_wp_error($id)) continue;
        $filled = false;
        foreach (aiw_page_fields($slug) as $key => $def) {
            if ($def['type'] === 'media' || !array_key_exists($key, $values)) continue;
            if (!$overwrite && trim((string) get_post_meta($id, "aiw_$key", true)) !== '') continue;
            aiw_set($id, $key, $def, $values[$key]);
            $filled = true;
        }
        aiw_set_base($id, $values);
        $stats[$existing ? ($filled ? 'updated' : 'skipped') : 'created']++;
    }

    return $stats;
}

/** [{heading?, paragraphs[], list?}] → block-editor markup. */
function aiw_sections_to_blocks(array $sections): string {
    $out = [];
    foreach ($sections as $i => $s) {
        if (empty($s['heading']) && $i > 0) $out[] = "<!-- wp:separator -->\n<hr class=\"wp-block-separator has-alpha-channel-opacity\"/>\n<!-- /wp:separator -->";
        if (!empty($s['heading'])) $out[] = "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">" . esc_html($s['heading']) . "</h2>\n<!-- /wp:heading -->";
        foreach ($s['paragraphs'] ?? [] as $p) $out[] = "<!-- wp:paragraph -->\n<p>" . esc_html($p) . "</p>\n<!-- /wp:paragraph -->";
        if (!empty($s['list'])) {
            $items = implode('', array_map(fn($li) => "<!-- wp:list-item -->\n<li>" . esc_html($li) . "</li>\n<!-- /wp:list-item -->", $s['list']));
            $out[] = "<!-- wp:list -->\n<ul class=\"wp-block-list\">$items</ul>\n<!-- /wp:list -->";
        }
    }
    return implode("\n\n", $out);
}

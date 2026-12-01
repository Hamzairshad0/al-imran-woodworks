<?php
/**
 * Field definitions and a small meta-box renderer (no ACF needed).
 * Every field is stored as post meta "aiw_<key>".
 *
 * Types: text, textarea, lines (one item per line → array), paragraphs (blank line between → array),
 *        select, checkbox, media (single attachment id), gallery (comma-separated attachment ids),
 *        facet (range select) and styles (style checkboxes), offered per collection by aiw_facets().
 */

if (!defined('ABSPATH')) exit;

const AIW_CATEGORIES = [
    'doors' => 'Doors',
    'kitchen-cabinets' => 'Kitchen Cabinets',
    'wardrobes' => 'Wardrobes',
    'beds' => 'Beds',
    'sofas' => 'Sofas',
    'dewan' => 'Dewan',
    'study-tables' => 'Study Tables',
    'tables' => 'Tables',
    'lcd-cabinets' => 'LCD Cabinets',
];

function aiw_product_fields(): array {
    return [
        'category' => ['label' => 'Collection', 'type' => 'select', 'options' => AIW_CATEGORIES],
        'kind' => ['label' => 'Kind', 'type' => 'select', 'options' => ['commission' => 'Made-to-order line', 'model' => 'Catalogued model (has a model number)']],
        'model_number' => ['label' => 'Model number', 'type' => 'text', 'help' => 'Exactly as in the catalogue, e.g. DM-721. Leave empty for made-to-order lines.'],
        'subcategory' => ['label' => 'Type / range', 'type' => 'facet', 'help' => 'Ranges of the chosen collection. A product needs a range or (doors) at least one style, or it is not shown.'],
        'styles' => ['label' => 'Door styles', 'type' => 'styles'],
        'short_description' => ['label' => 'Short description', 'type' => 'textarea'],
        'description' => ['label' => 'Description', 'type' => 'paragraphs', 'help' => 'Leave a blank line between paragraphs.'],
        'features' => ['label' => 'Features (one per line)', 'type' => 'lines'],
        'variations' => ['label' => 'Variations (one per line)', 'type' => 'lines'],
        'customisation' => ['label' => 'Customisation options (one per line)', 'type' => 'lines'],
        'material' => ['label' => 'Material', 'type' => 'text', 'help' => 'Leave empty until confirmed (shows "Confirmed at consultation").'],
        'finish' => ['label' => 'Finish', 'type' => 'text'],
        'lead_time' => ['label' => 'Lead time', 'type' => 'text'],
        'warranty' => ['label' => 'Warranty', 'type' => 'text'],
        'featured' => ['label' => 'Featured on the homepage', 'type' => 'checkbox'],
        'gallery' => ['label' => 'Photos (Media Library)', 'type' => 'gallery', 'help' => 'When empty, the photos already in the website code are used.'],
        'related' => ['label' => 'Related products (slugs, one per line)', 'type' => 'lines'],
        'seo_title' => ['label' => 'SEO title', 'type' => 'text'],
        'seo_description' => ['label' => 'SEO description', 'type' => 'textarea'],
    ];
}

function aiw_collection_fields(): array {
    return [
        'nav_label' => ['label' => 'Menu label', 'type' => 'text'],
        'intro' => ['label' => 'Introduction', 'type' => 'textarea'],
        'hero' => ['label' => 'Hero photo', 'type' => 'media', 'help' => 'When empty, the hero already in the website code is used.'],
        'gallery' => ['label' => 'Gallery photos', 'type' => 'gallery', 'help' => 'When empty, the gallery already in the website code is used.'],
        'seo_title' => ['label' => 'SEO title', 'type' => 'text'],
        'seo_description' => ['label' => 'SEO description', 'type' => 'textarea'],
    ];
}

function aiw_post_fields(): array {
    return [
        'dek' => ['label' => 'Standfirst (dek)', 'type' => 'textarea', 'help' => 'One or two sentences under the title.'],
        'related' => ['label' => 'Related articles (slugs, one per line)', 'type' => 'lines'],
    ];
}

/**
 * Published ranges and styles per collection, from the website records saved on import
 * ([collection slug => ['ranges' => [slug => name], 'styles' => [slug => name]]]).
 */
function aiw_facets(): array {
    $out = [];
    foreach (get_posts(['post_type' => 'aiw_collection', 'post_status' => 'any', 'numberposts' => -1, 'orderby' => 'menu_order', 'order' => 'ASC']) as $c) {
        $base = json_decode((string) get_post_meta($c->ID, '_aiw_base', true), true) ?: [];
        $pick = fn($list) => array_column(array_filter((array) $list, fn($s) => ($s['publication'] ?? '') === 'published'), 'name', 'slug');
        $out[$c->post_name] = ['ranges' => $pick($base['subcategories'] ?? []), 'styles' => $pick($base['styles'] ?? [])];
    }
    return $out;
}

/** Read a field as the type the frontend expects. */
function aiw_get(int $post_id, string $key, array $def) {
    $raw = get_post_meta($post_id, "aiw_$key", true);
    switch ($def['type']) {
        case 'lines':
        case 'styles':
        case 'collections':
            return array_values(array_filter(array_map('trim', preg_split('/\r?\n/', (string) $raw)), 'strlen'));
        case 'steps':
            // one per line: Title | Text  (optionally | /link | Link label)
            $steps = [];
            foreach (preg_split('/\r?\n/', (string) $raw) as $line) {
                $parts = array_map('trim', explode('|', $line));
                if (($parts[0] ?? '') === '') continue;
                $step = ['title' => $parts[0], 'text' => $parts[1] ?? ''];
                if (!empty($parts[2]) && !empty($parts[3])) $step += ['href' => $parts[2], 'linkLabel' => $parts[3]];
                $steps[] = $step;
            }
            return $steps;
        case 'paragraphs':
            return array_values(array_filter(array_map('trim', preg_split('/\r?\n\s*\r?\n/', (string) $raw)), 'strlen'));
        case 'checkbox':
            return $raw === '1';
        case 'media':
            return $raw ? (int) $raw : null;
        case 'gallery':
            return array_values(array_filter(array_map('intval', explode(',', (string) $raw))));
        default:
            $v = trim((string) $raw);
            return $v === '' ? null : $v;
    }
}

/** Write a field from a frontend-shaped value (used by the importer). */
function aiw_set(int $post_id, string $key, array $def, $value): void {
    switch ($def['type']) {
        case 'lines':
        case 'styles':
        case 'collections':
            $value = implode("\n", (array) $value);
            break;
        case 'steps':
            $value = implode("\n", array_map(fn($s) => implode(' | ', array_filter([$s['title'] ?? '', $s['text'] ?? '', $s['href'] ?? null, $s['linkLabel'] ?? null], fn($x) => $x !== null)), (array) $value));
            break;
        case 'paragraphs':
            $value = implode("\n\n", (array) $value);
            break;
        case 'checkbox':
            $value = $value ? '1' : '';
            break;
        case 'gallery':
            $value = implode(',', (array) $value);
            break;
    }
    update_post_meta($post_id, "aiw_$key", $value ?? '');
}

function aiw_render_fields(WP_Post $post, array $fields): void {
    wp_nonce_field('aiw_save_fields', 'aiw_fields_nonce');
    echo '<table class="form-table aiw-fields"><tbody>';
    foreach ($fields as $key => $def) {
        $name = "aiw[$key]";
        $raw = get_post_meta($post->ID, "aiw_$key", true);
        echo '<tr><th scope="row"><label for="aiw-' . esc_attr($key) . '">' . esc_html($def['label']) . '</label></th><td>';
        switch ($def['type']) {
            case 'textarea':
            case 'lines':
            case 'paragraphs':
            case 'steps':
                $rows = in_array($def['type'], ['paragraphs', 'steps'], true) ? 8 : 4;
                printf('<textarea id="aiw-%s" name="%s" rows="%d" class="large-text">%s</textarea>', esc_attr($key), esc_attr($name), $rows, esc_textarea($raw));
                break;
            case 'select':
                printf('<select id="aiw-%s" name="%s">', esc_attr($key), esc_attr($name));
                foreach ($def['options'] as $value => $label) {
                    printf('<option value="%s"%s>%s</option>', esc_attr($value), selected($raw, $value, false), esc_html($label));
                }
                echo '</select>';
                break;
            case 'checkbox':
                printf('<input type="hidden" name="%1$s" value=""><input type="checkbox" id="aiw-%2$s" name="%1$s" value="1"%3$s>', esc_attr($name), esc_attr($key), checked($raw, '1', false));
                break;
            case 'facet':
                printf('<select id="aiw-%s" name="%s"><option value="">— None / not confirmed —</option>', esc_attr($key), esc_attr($name));
                foreach (aiw_facets() as $collection => $f) {
                    if (!$f['ranges']) continue;
                    printf('<optgroup label="%s" data-collection="%s">', esc_attr(AIW_CATEGORIES[$collection] ?? $collection), esc_attr($collection));
                    foreach ($f['ranges'] as $slug => $label) printf('<option value="%s"%s>%s</option>', esc_attr($slug), selected($raw, $slug, false), esc_html($label));
                    echo '</optgroup>';
                }
                echo '</select>';
                break;
            case 'collections':
                $chosen = array_filter(array_map('trim', preg_split('/\r?\n/', (string) $raw)));
                printf('<input type="hidden" name="%s[]" value="">', esc_attr($name));
                foreach (AIW_CATEGORIES as $slug => $label) {
                    printf('<label style="display:inline-block;margin:0 14px 6px 0"><input type="checkbox" name="%s[]" value="%s"%s> %s</label>', esc_attr($name), esc_attr($slug), checked(in_array($slug, $chosen, true), true, false), esc_html($label));
                }
                break;
            case 'styles':
                $chosen = array_filter(array_map('trim', preg_split('/\r?\n/', (string) $raw)));
                printf('<input type="hidden" name="%s[]" value="">', esc_attr($name));
                foreach (aiw_facets() as $collection => $f) {
                    if (!$f['styles']) continue;
                    printf('<fieldset class="aiw-styles" data-collection="%s">', esc_attr($collection));
                    foreach ($f['styles'] as $slug => $label) {
                        printf('<label style="display:inline-block;margin:0 14px 6px 0"><input type="checkbox" name="%s[]" value="%s"%s> %s</label>', esc_attr($name), esc_attr($slug), checked(in_array($slug, $chosen, true), true, false), esc_html($label));
                    }
                    echo '</fieldset>';
                }
                break;
            case 'media':
            case 'gallery':
                $multiple = $def['type'] === 'gallery';
                printf('<div class="aiw-media" data-multiple="%s"><input type="hidden" name="%s" value="%s"><div class="aiw-media-preview">', $multiple ? '1' : '0', esc_attr($name), esc_attr($raw));
                foreach (array_filter(array_map('intval', explode(',', (string) $raw))) as $id) {
                    echo wp_get_attachment_image($id, 'thumbnail');
                }
                printf('</div><button type="button" class="button aiw-media-pick">%s</button> <button type="button" class="button-link aiw-media-clear">Clear</button></div>', $multiple ? 'Choose photos' : 'Choose photo');
                if (trim((string) $raw) === '') aiw_render_site_photos($post, $key);
                break;
            default:
                printf('<input type="text" id="aiw-%s" name="%s" value="%s" class="regular-text">', esc_attr($key), esc_attr($name), esc_attr($raw));
        }
        if (!empty($def['help'])) echo '<p class="description">' . esc_html($def['help']) . '</p>';
        echo '</td></tr>';
    }
    echo '</tbody></table>';
}

/**
 * While a photo field is empty, the website uses the photos built into its code (kept in the record's
 * "_aiw_base"). Show those, loaded from the website, so editors can see what is on the page now.
 */
function aiw_render_site_photos(WP_Post $post, string $key): void {
    $base = json_decode((string) get_post_meta($post->ID, '_aiw_base', true), true);
    $assets = $base[$key] ?? [];
    if (isset($assets['src']) || isset($assets['status'])) $assets = [$assets]; // a single hero photo
    $site = aiw_option('aiw_website', 'frontend_url');
    $photos = array_filter((array) $assets, fn($a) => is_array($a) && !empty($a['src']));
    if (!$photos) return;
    echo '<div class="aiw-site-photos"><p class="description" style="margin:10px 0 6px">Currently on the website (built into the site; choose photos above to replace them):</p>';
    foreach ($photos as $a) {
        $src = str_starts_with($a['src'], '/') && $site ? rtrim($site, '/') . $a['src'] : $a['src'];
        printf('<a href="%1$s" target="_blank" rel="noopener"><img src="%1$s" alt="%2$s" title="%3$s" loading="lazy" style="height:120px;width:auto;margin:0 8px 8px 0;border:1px solid #dcdcde;background:#f6f7f7"></a>', esc_url($src), esc_attr($a['alt'] ?? ''), esc_attr($a['src']));
    }
    if (!$site) echo '<p class="description">Set Settings → Website (headless) → Website URL to load these previews.</p>';
    echo '</div>';
}

function aiw_save_fields(int $post_id, array $fields): void {
    if (!isset($_POST['aiw_fields_nonce']) || !wp_verify_nonce($_POST['aiw_fields_nonce'], 'aiw_save_fields')) return;
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
    if (!current_user_can('edit_post', $post_id)) return;
    $input = wp_unslash($_POST['aiw'] ?? []);
    foreach ($fields as $key => $def) {
        if (!array_key_exists($key, $input)) continue;
        $value = $input[$key];
        if (in_array($def['type'], ['styles', 'collections'], true)) $value =implode("\n", array_map('sanitize_key', (array) $value));
        $value = in_array($def['type'], ['textarea', 'lines', 'paragraphs', 'styles', 'collections', 'steps'], true) ? sanitize_textarea_field($value) : sanitize_text_field($value);
        update_post_meta($post_id, "aiw_$key", $value);
    }
}

add_action('admin_enqueue_scripts', function () {
    $screen = get_current_screen();
    if (!$screen || !in_array($screen->post_type, ['aiw_product', 'aiw_collection', 'post', 'aiw_page', 'aiw_project'], true)) return;
    wp_enqueue_media();
    wp_add_inline_style('wp-admin', '.aiw-media-preview img{width:72px;height:72px;object-fit:cover;margin:0 6px 6px 0;border:1px solid #dcdcde}');
    wp_add_inline_script('jquery-core', <<<'JS'
jQuery(function ($) {
  // Only offer the ranges and styles of the chosen collection.
  function syncFacets() {
    var c = $('#aiw-category').val(), range = $('#aiw-subcategory');
    range.find('optgroup').each(function () {
      var match = $(this).data('collection') === c;
      $(this).prop('disabled', !match).toggle(match);
    });
    if (range.find('option:selected').parent('optgroup').prop('disabled')) range.val('');
    $('.aiw-styles').each(function () {
      var match = $(this).data('collection') === c;
      $(this).toggle(match).find('input').prop('disabled', !match);
    });
    $('.aiw-styles').closest('tr').toggle($('.aiw-styles').filter(function () { return $(this).data('collection') === c; }).length > 0);
  }
  if ($('#aiw-category').length) { $('#aiw-category').on('change', syncFacets); syncFacets(); }

  $(document).on('click', '.aiw-media-pick', function (e) {
    e.preventDefault();
    var box = $(this).closest('.aiw-media'), multiple = box.data('multiple') == 1;
    var input = box.find('input[type=hidden]'), preview = box.find('.aiw-media-preview');
    var frame = wp.media({ title: 'Choose photos', multiple: multiple ? 'add' : false, library: { type: 'image' } });
    frame.on('open', function () {
      var sel = frame.state().get('selection');
      (input.val() || '').split(',').filter(Boolean).forEach(function (id) { sel.add(wp.media.attachment(id)); });
    });
    frame.on('select', function () {
      var items = frame.state().get('selection').toJSON();
      input.val(items.map(function (a) { return a.id; }).join(','));
      preview.html(items.map(function (a) {
        var url = (a.sizes && a.sizes.thumbnail ? a.sizes.thumbnail.url : a.url);
        return '<img src="' + url + '" alt="">';
      }).join(''));
      box.nextAll('.aiw-site-photos').toggle(items.length === 0);
    });
    frame.open();
  });
  $(document).on('click', '.aiw-media-clear', function (e) {
    e.preventDefault();
    var box = $(this).closest('.aiw-media');
    box.find('input[type=hidden]').val('');
    box.find('.aiw-media-preview').empty();
    box.nextAll('.aiw-site-photos').show();
  });
});
JS);
});

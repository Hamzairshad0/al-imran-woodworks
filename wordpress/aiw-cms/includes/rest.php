<?php
/**
 * GET /wp-json/aiw/v1/content — everything the website needs, already in its own shapes
 * (see src/types/catalogue.ts in the website repo). Only published content is included.
 *
 * Seeded records keep the website's original record in the hidden meta "_aiw_base"; fields edited
 * here are laid over it, so values WordPress does not manage (filters' drawings, enquiry options…) survive.
 */

if (!defined('ABSPATH')) exit;

add_action('rest_api_init', function () {
    register_rest_route('aiw/v1', '/content', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => fn() => rest_ensure_response(aiw_content()),
    ]);
});

function aiw_content(): array {
    return [
        'version' => 1,
        'generatedAt' => gmdate('c'),
        'business' => aiw_business_payload(),
        'categories' => array_map('aiw_collection_payload', aiw_posts('aiw_collection')),
        'products' => array_map('aiw_product_payload', aiw_posts('aiw_product')),
        'articles' => array_map('aiw_article_payload', aiw_posts('post', ['orderby' => ['date' => 'DESC', 'menu_order' => 'ASC']])),
        'pages' => aiw_pages_payload(),
        'projects' => array_values(array_filter(array_map('aiw_project_payload', aiw_posts('aiw_project')))),
    ];
}

/** Site pages: page slug → only the fields that are filled in (the website keeps its defaults for the rest). */
function aiw_pages_payload(): array {
    $out = [];
    foreach (aiw_posts('aiw_page') as $post) {
        $page = [];
        foreach (aiw_page_fields($post->post_name) as $key => $def) {
            $v = aiw_get($post->ID, $key, $def);
            if ($def['type'] === 'media') $v = $v ? aiw_asset($v) : null;
            if ($v !== null && $v !== [] && $v !== '') $page[$key] = $v;
        }
        if ($page) $out[$post->post_name] = $page;
    }
    return $out;
}

function aiw_project_payload(WP_Post $post): ?array {
    $f = aiw_project_fields();
    $g = fn(string $key) => aiw_get($post->ID, $key, $f[$key]);
    $cover = $g('cover') ? aiw_asset($g('cover')) : null;
    if (!$cover) return null; // shown only once it has a cover photo
    return [
        'slug' => $post->post_name,
        'title' => aiw_title($post),
        'type' => $g('type') ?? '',
        'city' => $g('city'),
        'summary' => $g('summary') ?? '',
        'body' => $g('body'),
        'materials' => $g('materials'),
        'cover' => $cover,
        'gallery' => aiw_assets($g('gallery')),
        'categories' => $g('categories'),
    ];
}

function aiw_posts(string $type, array $args = []): array {
    return get_posts($args + ['post_type' => $type, 'post_status' => 'publish', 'numberposts' => -1, 'orderby' => ['menu_order' => 'ASC', 'date' => 'ASC']]);
}

function aiw_base(WP_Post $post): array {
    $base = json_decode((string) get_post_meta($post->ID, '_aiw_base', true), true);
    return is_array($base) ? $base : [];
}

/** A WordPress attachment as the website's Asset shape. */
function aiw_asset(int $id): ?array {
    $img = wp_get_attachment_image_src($id, 'full');
    if (!$img) return null;
    $alt = trim((string) get_post_meta($id, '_wp_attachment_image_alt', true));
    return [
        'status' => 'original',
        'src' => $img[0],
        'width' => (int) $img[1],
        'height' => (int) $img[2],
        'alt' => $alt !== '' ? $alt : aiw_title(get_post($id)),
        'brief' => 'Uploaded in WordPress.',
        'surface' => 'walnut-panel',
        'fit' => 'contain',
    ];
}

function aiw_assets(array $ids): array {
    return array_values(array_filter(array_map('aiw_asset', $ids)));
}

function aiw_business_payload(): array {
    $out = [];
    $map = ['email' => 'email', 'phone' => 'phone', 'address' => 'address', 'opening_hours' => 'openingHours', 'whatsapp_number' => 'whatsappNumber',
        'instagram_url' => 'instagramUrl', 'instagram_handle' => 'instagramHandle', 'facebook_url' => 'facebookUrl', 'facebook_handle' => 'facebookHandle'];
    foreach ($map as $key => $json) $out[$json] = aiw_option('aiw_business', $key);
    return $out;
}

function aiw_collection_payload(WP_Post $post): array {
    $f = aiw_collection_fields();
    $hero = aiw_get($post->ID, 'hero', $f['hero']);
    $gallery = aiw_assets(aiw_get($post->ID, 'gallery', $f['gallery']));
    return array_filter([
        'slug' => $post->post_name,
        'name' => aiw_title($post),
        'navLabel' => aiw_get($post->ID, 'nav_label', $f['nav_label']),
        'intro' => aiw_get($post->ID, 'intro', $f['intro']),
        'hero' => $hero ? aiw_asset($hero) : null,
        'gallery' => $gallery ?: null,
        'seo' => array_filter(['title' => aiw_get($post->ID, 'seo_title', $f['seo_title']), 'description' => aiw_get($post->ID, 'seo_description', $f['seo_description'])]) ?: null,
    ], fn($v) => $v !== null);
}

function aiw_product_payload(WP_Post $post): array {
    $f = aiw_product_fields();
    $g = fn(string $key) => aiw_get($post->ID, $key, $f[$key]);
    $base = aiw_base($post);
    $gallery = aiw_assets($g('gallery'));
    $p = array_merge($base, [
        'id' => $base['id'] ?? 'aiw-' . $post->post_name,
        'slug' => $post->post_name,
        'name' => aiw_title($post),
        'modelNumber' => $g('model_number'),
        'kind' => $g('kind') ?? 'commission',
        'category' => $g('category'),
        'subcategory' => $g('subcategory'),
        'styles' => $g('styles'),
        'shortDescription' => $g('short_description') ?? '',
        'description' => $g('description'),
        'features' => $g('features'),
        'variations' => $g('variations'),
        'customisation' => $g('customisation'),
        'material' => $g('material'),
        'finish' => $g('finish'),
        'leadTime' => $g('lead_time'),
        'warranty' => $g('warranty'),
        'featured' => $g('featured'),
        'related' => $g('related'),
        'publication' => 'published',
        'gallery' => $gallery ?: ($base['gallery'] ?? []),
    ]);
    $p['seo'] = [
        'title' => $g('seo_title') ?? ($base['seo']['title'] ?? aiw_title($post)),
        'description' => $g('seo_description') ?? ($base['seo']['description'] ?? ($g('short_description') ?? '')),
    ];
    return $p;
}

function aiw_article_payload(WP_Post $post): array {
    $f = aiw_post_fields();
    $base = aiw_base($post);
    $thumb = get_post_thumbnail_id($post);
    $terms = array_filter(get_the_category($post->ID), fn($t) => $t->slug !== 'uncategorized');
    return array_merge($base, [
        'slug' => $post->post_name,
        'title' => aiw_title($post),
        'dek' => aiw_get($post->ID, 'dek', $f['dek']) ?? wp_strip_all_tags(get_the_excerpt($post)),
        'category' => $terms ? html_entity_decode(reset($terms)->name) : ($base['category'] ?? 'Journal'),
        'cover' => ($thumb ? aiw_asset($thumb) : null) ?? ($base['cover'] ?? null),
        'date' => get_the_date('Y-m-d', $post),
        'sections' => aiw_sections($post->post_content),
        'related' => aiw_get($post->ID, 'related', $f['related']),
        'publication' => 'published',
    ]);
}

/**
 * Block-editor HTML → [{heading?, paragraphs[], list?}]: each H2/H3 or Separator starts a section;
 * paragraphs and the items of a list are collected as plain text.
 */
function aiw_sections(string $content): array {
    $html = do_blocks($content);
    $sections = [];
    $current = ['paragraphs' => []];
    $doc = new DOMDocument();
    libxml_use_internal_errors(true);
    $doc->loadHTML('<?xml encoding="utf-8"?><div id="aiw-root">' . $html . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
    libxml_clear_errors();
    $root = $doc->getElementById('aiw-root');
    $text = fn(DOMNode $n) => trim(preg_replace('/\s+/u', ' ', $n->textContent));
    foreach ($root ? $root->childNodes : [] as $node) {
        if (!$node instanceof DOMElement) continue;
        $tag = strtolower($node->tagName);
        $open = $current['paragraphs'] || !empty($current['list']) || isset($current['heading']);
        if (in_array($tag, ['h2', 'h3'], true)) {
            if ($open) $sections[] = $current;
            $current = ['heading' => $text($node), 'paragraphs' => []];
        } elseif ($tag === 'hr' || ($tag === 'p' && !empty($current['list']) && $text($node) !== '')) {
            // A separator, or text after a list, starts a new untitled section.
            if ($open) $sections[] = $current;
            $current = ['paragraphs' => []];
            if ($tag === 'p') $current['paragraphs'][] = $text($node);
        } elseif ($tag === 'p' && $text($node) !== '') {
            $current['paragraphs'][] = $text($node);
        } elseif (in_array($tag, ['ul', 'ol'], true)) {
            foreach ($node->getElementsByTagName('li') as $li) $current['list'][] = $text($li);
        }
    }
    if ($current['paragraphs'] || !empty($current['list']) || isset($current['heading'])) $sections[] = $current;
    return $sections;
}

/** The raw title as typed (get_the_title() HTML-escapes and texturizes it). */
function aiw_title(?WP_Post $post): string {
    return $post ? html_entity_decode($post->post_title, ENT_QUOTES | ENT_HTML5, 'UTF-8') : '';
}

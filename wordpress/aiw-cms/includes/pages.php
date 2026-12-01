<?php
/**
 * Site pages (aiw_page): wording and photos of the website's fixed pages. One record per page,
 * created automatically; an empty field shows the website's own default (src/data/pages.ts).
 * Projects (aiw_project): completed work, shown on /projects and /projects/<slug>.
 */

if (!defined('ABSPATH')) exit;

const AIW_PAGES = [
    'home' => 'Home',
    'about' => 'About',
    'contact' => 'Contact',
    'process' => 'How we work (Bespoke page steps)',
    'projects' => 'Projects page',
];

function aiw_page_fields(string $slug): array {
    $title = fn($label) => ['label' => $label, 'type' => 'textarea', 'help' => 'Each new line starts a new line of the title.'];
    $steps = ['label' => 'Steps', 'type' => 'steps', 'help' => 'One step per line: Title | Text'];
    $fields = [
        'home' => [
            'heroEyebrow' => ['label' => 'Hero: small line above the title', 'type' => 'text'],
            'heroTitle' => $title('Hero: title'),
            'heroPhoto' => ['label' => 'Hero photo (desktop, landscape)', 'type' => 'media'],
            'heroPhotoMobile' => ['label' => 'Hero photo (phones, portrait)', 'type' => 'media'],
            'productsTitle' => ['label' => '"Our Products": heading', 'type' => 'text'],
            'productsLine' => ['label' => '"Our Products": line under the heading', 'type' => 'textarea'],
            'featuredTitle' => ['label' => '"Featured Work": heading', 'type' => 'text', 'help' => 'Products ticked "Featured on the homepage" appear in this section.'],
            'aboutTitle' => ['label' => '"About Us": heading', 'type' => 'text'],
            'aboutText' => ['label' => '"About Us": text', 'type' => 'textarea'],
            'aboutPhoto' => ['label' => '"About Us": photo', 'type' => 'media'],
            'contactTitle' => $title('Closing section: title'),
            'contactText' => ['label' => 'Closing section: text', 'type' => 'textarea'],
            'contactPhoto' => ['label' => 'Closing section: background photo', 'type' => 'media'],
        ],
        'about' => [
            'title' => $title('Title on the photo'),
            'photo' => ['label' => 'Main photo', 'type' => 'media'],
            'story' => ['label' => 'Story (optional)', 'type' => 'paragraphs', 'help' => 'Shown under the company name. Leave a blank line between paragraphs.'],
            'ctaTitle' => ['label' => 'Closing line (next to the WhatsApp button)', 'type' => 'text'],
        ],
        'contact' => [
            'title' => $title('Title'),
            'photo' => ['label' => 'Photo', 'type' => 'media'],
            'note' => ['label' => 'Note under the WhatsApp button', 'type' => 'textarea'],
            'steps' => ['label' => '"What to send" list', 'type' => 'steps', 'help' => 'One per line: Title | Text — optionally add | /link | Link text'],
        ],
        'process' => ['steps' => $steps],
        'projects' => ['intro' => ['label' => 'Introduction', 'type' => 'textarea']],
    ];
    return $fields[$slug] ?? [];
}

function aiw_project_fields(): array {
    return [
        'type' => ['label' => 'Project type', 'type' => 'text', 'help' => 'e.g. Carved entrance door, Kitchen'],
        'city' => ['label' => 'Location', 'type' => 'text', 'help' => 'Area or city, e.g. DHA Lahore. Only with the client\'s agreement.'],
        'summary' => ['label' => 'Short summary', 'type' => 'textarea'],
        'body' => ['label' => 'Story (optional)', 'type' => 'paragraphs', 'help' => 'Leave a blank line between paragraphs.'],
        'materials' => ['label' => 'Materials / finishes (one per line)', 'type' => 'lines'],
        'cover' => ['label' => 'Cover photo (required)', 'type' => 'media', 'help' => 'A project is only shown on the website once it has a cover photo.'],
        'gallery' => ['label' => 'More photos', 'type' => 'gallery'],
        'categories' => ['label' => 'Products in this project', 'type' => 'collections'],
    ];
}

add_action('init', function () {
    register_post_type('aiw_page', [
        'label' => 'Site pages',
        'labels' => ['name' => 'Site pages', 'singular_name' => 'Site page', 'edit_item' => 'Edit site page'],
        'public' => false,
        'show_ui' => true,
        'show_in_rest' => false,
        'menu_icon' => 'dashicons-welcome-widgets-menus',
        'menu_position' => 4,
        'supports' => ['title'],
        'capability_type' => 'post',
        'capabilities' => ['create_posts' => 'do_not_allow', 'delete_posts' => 'do_not_allow', 'delete_published_posts' => 'do_not_allow'],
        'map_meta_cap' => true,
    ]);
    register_post_type('aiw_project', [
        'label' => 'Projects',
        'labels' => ['name' => 'Projects', 'singular_name' => 'Project', 'add_new_item' => 'Add project', 'edit_item' => 'Edit project'],
        'public' => false,
        'show_ui' => true,
        'show_in_rest' => false,
        'menu_icon' => 'dashicons-format-gallery',
        'menu_position' => 7,
        'supports' => ['title', 'page-attributes'],
    ]);
});

// The site pages always exist (an empty field = the website's default wording/photo).
add_action('admin_init', function () {
    foreach (AIW_PAGES as $slug => $label) {
        if (!get_posts(['post_type' => 'aiw_page', 'name' => $slug, 'post_status' => 'any', 'numberposts' => 1, 'fields' => 'ids'])) {
            wp_insert_post(['post_type' => 'aiw_page', 'post_name' => $slug, 'post_title' => $label, 'post_status' => 'publish', 'menu_order' => array_search($slug, array_keys(AIW_PAGES), true)]);
        }
    }
});

add_action('add_meta_boxes', function () {
    add_meta_box('aiw_page_fields', 'Page content', function ($p) {
        echo '<p class="description">Empty fields show the website\'s current wording and photos. Changes go live a few seconds after Update.</p>';
        aiw_render_fields($p, aiw_page_fields($p->post_name));
    }, 'aiw_page', 'normal', 'high');
    add_meta_box('aiw_project_fields', 'Project details', fn($p) => aiw_render_fields($p, aiw_project_fields()), 'aiw_project', 'normal', 'high');
});

add_action('save_post_aiw_page', fn($id) => aiw_save_fields($id, aiw_page_fields((string) get_post_field('post_name', $id))));
add_action('save_post_aiw_project', fn($id) => aiw_save_fields($id, aiw_project_fields()));

// Site pages are fixed: keep their slugs, list them in site order, hide "Add new".
add_filter('wp_insert_post_data', function ($data, $postarr) {
    if ($data['post_type'] === 'aiw_page' && !empty($postarr['ID'])) $data['post_name'] = get_post_field('post_name', $postarr['ID']);
    return $data;
}, 10, 2);
add_action('pre_get_posts', function ($q) {
    if (is_admin() && $q->is_main_query() && $q->get('post_type') === 'aiw_page') {
        $q->set('orderby', 'menu_order');
        $q->set('order', 'ASC');
    }
});

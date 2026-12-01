<?php
/**
 * Plugin Name: Al-Imran CMS (headless)
 * Description: Content model and REST feed for the Al-Imran Wood Works Next.js site. Products, collections, journal, projects, site pages and business details are edited here; the site reads /wp-json/aiw/v1/content and is refreshed when content is saved.
 * Version: 1.1.0
 * Requires PHP: 8.0
 * Author: Al-Imran Wood Works
 */

if (!defined('ABSPATH')) exit;

define('AIW_CMS_DIR', __DIR__);

require_once AIW_CMS_DIR . '/includes/fields.php';
require_once AIW_CMS_DIR . '/includes/content-types.php';
require_once AIW_CMS_DIR . '/includes/pages.php';
require_once AIW_CMS_DIR . '/includes/settings.php';
require_once AIW_CMS_DIR . '/includes/rest.php';
require_once AIW_CMS_DIR . '/includes/import.php';
require_once AIW_CMS_DIR . '/includes/deploy.php';

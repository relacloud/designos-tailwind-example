<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Support\SiteRepository;
use DesignOS\RendererBlade\BladePageRenderer;
use DesignOS\RendererBlade\DesignThemeCssVariables;
use DesignOS\RendererBlade\GeneratedComponentRegistry;
use Illuminate\Contracts\View\View;
use Illuminate\Support\HtmlString;

final class SiteController
{
    public function __construct(
        private readonly SiteRepository $sites,
        private readonly GeneratedComponentRegistry $componentRegistry,
        private readonly BladePageRenderer $renderer,
    ) {
    }

    public function __invoke(?string $path = null): View
    {
        $design = $this->sites->loadDesign();
        $site = $this->sites->loadPages();
        $requestedPath = $path === null || trim($path, '/') === ''
            ? '/'
            : '/' . trim($path, '/');
        $currentPage = null;
        foreach ($site['pages'] as $page) {
            $pagePath = '/' . trim((string) $page['path'], '/');
            if ($pagePath === '//' || trim((string) $page['path'], '/') === '') {
                $pagePath = '/';
            }
            if ($pagePath === $requestedPath) {
                $currentPage = $page;
                break;
            }
        }
        abort_if($currentPage === null, 404);
        $pageDocument = $currentPage['document'];
        $registry = $this->componentRegistry->load();
        $pageHtml = $this->renderer->render(
            $pageDocument,
            $design,
            $registry['components'],
            [
                'registry' => $registry['registry'],
                'context' => [
                    'site' => $site,
                    'design' => $design,
                    'currentPage' => $currentPage,
                ],
            ],
        );

        return view('site', [
            'site' => $site,
            'design' => $design,
            'currentPage' => $currentPage,
            'pageTitle' => $pageDocument['meta']['title'] ?? ($currentPage['name'] . ' — ' . $site['name']),
            'themeCss' => DesignThemeCssVariables::fromDesign($design),
            'pageHtml' => new HtmlString($pageHtml),
        ]);
    }
}

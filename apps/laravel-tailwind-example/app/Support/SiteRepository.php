<?php

declare(strict_types=1);

namespace App\Support;

use JsonException;
use RuntimeException;

final class SiteRepository
{
    /** @return array{schemaVersion: string, siteId: string, tokens: array<string, mixed>} */
    public function loadDesign(): array
    {
        $path = (string) config('designos.design_path');
        $design = $this->decode($path, 'DesignOS design document');

        if (($design['schemaVersion'] ?? null) !== '1' || !is_string($design['siteId'] ?? null) || !is_array($design['tokens'] ?? null)) {
            throw new RuntimeException('The DesignOS design artifact must be a version 1 design document with a siteId and tokens.');
        }

        return $design;
    }

    /** @return array{siteId: string, name: string, pages: list<array<string, mixed>>} */
    public function loadPages(): array
    {
        $path = (string) config('designos.pages_path');
        $pages = $this->decode($path, 'DesignOS page collection');

        if (!is_string($pages['siteId'] ?? null) || !is_string($pages['name'] ?? null) || !is_array($pages['pages'] ?? null)) {
            throw new RuntimeException('The DesignOS page artifact must include a siteId, name, and pages array.');
        }

        $design = $this->decode((string) config('designos.design_path'), 'DesignOS design document');
        if (is_string($design['siteId'] ?? null) && $design['siteId'] !== $pages['siteId']) {
            throw new RuntimeException('The DesignOS page and design artifacts must belong to the same siteId.');
        }

        foreach ($pages['pages'] as $page) {
            if (!is_array($page) || !is_string($page['path'] ?? null) || !is_array($page['document'] ?? null)) {
                throw new RuntimeException('Every DesignOS site page must have a path and PageDocument.');
            }
        }

        return $pages;
    }

    /** @return array<string, mixed> */
    private function decode(string $path, string $label): array
    {
        if (!is_file($path) || !is_readable($path)) {
            throw new RuntimeException("{$label} is missing or unreadable: {$path}");
        }

        try {
            $value = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException $exception) {
            throw new RuntimeException("The {$label} is not valid JSON.", previous: $exception);
        }

        if (!is_array($value)) {
            throw new RuntimeException("The {$label} must decode to a JSON object.");
        }

        return $value;
    }
}

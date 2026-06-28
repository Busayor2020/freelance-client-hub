<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Mimic the SPA's Origin header so Sanctum's EnsureFrontendRequestsAreStateful
        // middleware treats requests as stateful (cookie/session) the way the real
        // frontend does, instead of falling back to token auth.
        $this->withHeader('Referer', config('app.frontend_url'));
    }
}

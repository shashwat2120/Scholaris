<?php

namespace Tests;

use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    /**
     * Every feature of this app assumes the admin/instructor/student roles
     * exist, so seed them once the database is migrated for any test that
     * uses RefreshDatabase.
     */
    protected function setUp(): void
    {
        parent::setUp();

        if (in_array(RefreshDatabase::class, class_uses_recursive(static::class))) {
            $this->seed(RolesAndPermissionsSeeder::class);
        }
    }
}

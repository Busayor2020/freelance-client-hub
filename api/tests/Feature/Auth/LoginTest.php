<?php

use App\Models\User;

test('a user can log in with correct credentials', function () {
    $user = User::factory()->create(['password' => bcrypt('password')]);

    $response = $this->postJson('/api/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertOk();
    $response->assertJsonPath('email', $user->email);
    $this->assertAuthenticatedAs($user);
});

test('login fails with incorrect credentials', function () {
    $user = User::factory()->create(['password' => bcrypt('password')]);

    $response = $this->postJson('/api/login', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $response->assertUnprocessable();
    $this->assertGuest();
});

test('the authenticated user can be fetched from /api/user', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->getJson('/api/user');

    $response->assertOk();
    $response->assertJsonPath('id', $user->id);
});

test('/api/user is unauthorized for a guest', function () {
    $response = $this->getJson('/api/user');

    $response->assertUnauthorized();
});

test('a user can log out', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/logout')
        ->assertNoContent();

    // Assert against the 'web' guard explicitly: the 'auth:sanctum' middleware
    // call above switches Auth's default guard to 'sanctum' for the rest of
    // the test, and that guard wrapper caches its resolved user per-instance,
    // so an unscoped assertGuest() would check a stale cache, not real state.
    $this->assertGuest('web');
});

<?php

use App\Models\User;
use Illuminate\Auth\Events\Verified;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;

function signedVerificationUrl(User $user, ?string $hash = null): string
{
    return URL::temporarySignedRoute(
        'verification.verify',
        now()->addMinutes(60),
        ['id' => $user->id, 'hash' => $hash ?? sha1($user->email)],
    );
}

test('a valid signed link verifies the email', function () {
    Event::fake();

    $user = User::factory()->unverified()->create();

    $response = $this->actingAs($user)->getJson(signedVerificationUrl($user));

    $response->assertOk();
    expect($user->refresh()->hasVerifiedEmail())->toBeTrue();
    Event::assertDispatched(Verified::class);
});

test('a tampered hash does not verify the email', function () {
    $user = User::factory()->unverified()->create();

    $this->actingAs($user)
        ->getJson(signedVerificationUrl($user, sha1('someone-else@example.com')))
        ->assertForbidden();

    expect($user->refresh()->hasVerifiedEmail())->toBeFalse();
});

test('verifying an already-verified user does not redispatch the Verified event', function () {
    Event::fake();

    $user = User::factory()->create();

    $this->actingAs($user)->getJson(signedVerificationUrl($user))->assertOk();

    Event::assertNotDispatched(Verified::class);
});

test('an unverified user can request the verification email be resent', function () {
    Notification::fake();

    $user = User::factory()->unverified()->create();

    $this->actingAs($user)->postJson('/api/email/verification-notification')->assertNoContent();

    Notification::assertSentTo($user, VerifyEmail::class);
});

test('an already-verified user does not get another verification email', function () {
    Notification::fake();

    $user = User::factory()->create();

    $this->actingAs($user)->postJson('/api/email/verification-notification')->assertNoContent();

    Notification::assertNotSentTo($user, VerifyEmail::class);
});

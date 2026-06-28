<?php

namespace App\Providers;

use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Listeners\SendEmailVerificationNotification;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        JsonResource::withoutWrapping();

        $this->configureAuthNotificationUrls();

        // The Laravel 12 skeleton has no EventServiceProvider, so this default
        // listener isn't auto-registered the way it is in older Laravel apps.
        Event::listen(Registered::class, SendEmailVerificationNotification::class);
    }

    /**
     * Point email verification and password reset links at the SPA instead
     * of the API, since this is a decoupled frontend.
     */
    protected function configureAuthNotificationUrls(): void
    {
        VerifyEmail::createUrlUsing(function (object $notifiable) {
            $id = $notifiable->getKey();
            $hash = sha1($notifiable->getEmailForVerification());

            $signedUrl = URL::temporarySignedRoute(
                'verification.verify',
                now()->addMinutes(60),
                ['id' => $id, 'hash' => $hash],
            );

            $query = parse_url($signedUrl, PHP_URL_QUERY);

            return config('app.frontend_url')."/verify-email/{$id}/{$hash}?{$query}";
        });

        ResetPassword::createUrlUsing(function (object $notifiable, string $token) {
            $query = http_build_query([
                'token' => $token,
                'email' => $notifiable->getEmailForPasswordReset(),
            ]);

            return config('app.frontend_url')."/reset-password?{$query}";
        });
    }
}

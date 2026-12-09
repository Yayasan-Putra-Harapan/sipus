
<?php

use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\RateLimiter;
use Laravel\Fortify\Features;

function fakeMdmLogin(array $overrides = []): void
{
    Http::fake([
        '*/auth/login' => Http::response([
            'data' => [
                'token' => 'test-mdm-access-token',
                'token_type' => 'Bearer',
                'user' => array_merge([
                    'id' => 1001,
                    'name' => 'Test User',
                    'username' => 'testuser',
                    'email' => 'test@example.com',
                    'role' => 'guru',
                    'is_aktif' => true,
                ], $overrides),
            ],
        ], 200),
    ]);
}

test('login screen can be rendered', function () {
    $response = $this->get(route('login'));

    $response->assertOk();
});

test('users can authenticate using the MDM login screen', function () {
    fakeMdmLogin();

    $response = $this->post(route('login.store'), [
        'email' => 'test@example.com',
        'password' => 'mdm-password',
    ]);

    $this->assertAuthenticated();

    $response->assertRedirect(route('dashboard', absolute: false));

    $this->assertDatabaseHas('users', [
        'mdm_user_id' => 1001,
        'email' => 'test@example.com',
        'role' => 'guru',
    ]);
});

test('users with two factor enabled are redirected to two factor challenge', function () {
    $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());

    Features::twoFactorAuthentication([
        'confirm' => true,
        'confirmPassword' => true,
    ]);

    $user = User::factory()->withTwoFactor()->create([
        'mdm_user_id' => 1001,
    ]);

    fakeMdmLogin([
        'id' => 1001,
        'email' => $user->email,
    ]);

    $response = $this->post(route('login'), [
        'email' => 'test@example.com',
        'password' => 'mdm-password',
    ]);

    $response->assertRedirect(route('two-factor.login'));
    $response->assertSessionHas('login.id', $user->id);
    $this->assertGuest();
});

test('users can not authenticate with invalid MDM credentials', function () {
    Http::fake([
        '*/auth/login' => Http::response([
            'message' => 'Kredensial tidak valid.',
        ], 401),
    ]);

    $this->post(route('login.store'), [
        'email' => 'test@example.com',
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('users can logout', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('logout'));

    $response->assertRedirect(route('home'));

    $this->assertGuest();
});

test('users are rate limited', function () {
    $email = 'test@example.com';

    RateLimiter::increment(md5('login'.implode('|', [$email, '127.0.0.1'])), amount: 5);

    $response = $this->post(route('login.store'), [
        'email' => $email,
        'password' => 'wrong-password',
    ]);

    $response->assertTooManyRequests();
});

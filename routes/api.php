<?php
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AttendeeController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\RegistrationController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\StaffController;
use App\Http\Controllers\Api\TicketTypeController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\VenueController;
use Illuminate\Support\Facades\Route;


Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // [URL, parameter, controller, permission name]
    $resources = [
        ['venues', 'venue', VenueController::class, 'venue'],
        ['events', 'event', EventController::class, 'event'],
        ['ticket-types', 'ticketType', TicketTypeController::class, 'ticket_type'],
        ['attendees', 'attendee', AttendeeController::class, 'attendee'],
        ['registrations', 'registration', RegistrationController::class, 'registration'],
        ['payments', 'payment', PaymentController::class, 'payment'],
        ['users', 'user', UserController::class, 'user'],
        ['staff', 'staff', StaffController::class, 'staff'],
        ['roles', 'role', RoleController::class, 'role'],
    ];

    foreach ($resources as [$uri, $param, $controller, $name]) {
        Route::get("/{$uri}", [$controller, 'index'])->middleware("permission:{$name}.view");
        Route::get("/{$uri}/{{$param}}", [$controller, 'show'])->middleware("permission:{$name}.view");
        Route::post("/{$uri}", [$controller, 'store'])->middleware("permission:{$name}.create");
        Route::put("/{$uri}/{{$param}}", [$controller, 'update'])->middleware("permission:{$name}.update");
        Route::delete("/{$uri}/{{$param}}", [$controller, 'destroy'])->middleware("permission:{$name}.delete");
    }

    Route::get('/permissions', [RoleController::class, 'permissions'])
        ->middleware('permission:role.view');

    Route::post('/registrations/{registration}/check-in', [RegistrationController::class, 'checkIn'])
        ->middleware('permission:registration.checkin');
});
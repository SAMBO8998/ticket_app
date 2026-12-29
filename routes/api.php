<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\VenueController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::controller(VenueController::class)->group(function () {
        Route::get('/venues', 'index')->middleware('permission:venue.view');
        Route::get('/venues/{venue}', 'show')->middleware('permission:venue.view');
        Route::post('/venues', 'store')->middleware('permission:venue.create');
        Route::put('/venues/{venue}', 'update')->middleware('permission:venue.update');
        Route::delete('/venues/{venue}', 'destroy')->middleware('permission:venue.delete');
    });
});
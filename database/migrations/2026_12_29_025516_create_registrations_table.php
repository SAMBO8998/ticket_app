<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attendee_id')->constrained();
            $table->foreignId('ticket_type_id')->constrained();
            $table->dateTime('registration_date')->useCurrent();
            $table->decimal('ticket_price', 10, 2);
            $table->string('status')->default('active');
            $table->string('attendance_status')->default('not_checked_in');
            $table->timestamps();
        });

        DB::statement("ALTER TABLE registrations ADD CONSTRAINT registrations_check
            CHECK (ticket_price >= 0
                AND status IN ('active','cancelled')
                AND attendance_status IN ('not_checked_in','attended','absent'))");
    }

    public function down(): void
    {
        Schema::dropIfExists('registrations');
    }
};
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('ticket_types', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained();
            $table->string('name');
            $table->decimal('price', 10, 2);
            $table->integer('capacity');
            $table->timestamps();
            $table->unique(['event_id', 'name']);
        });
        DB::statement('ALTER TABLE ticket_types ADD CONSTRAINT ticket_types_check
            CHECK (price >= 0 AND capacity > 0)');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ticket_types');
    }
};

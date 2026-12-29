<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('venues', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('address');
            $table->integer('capacity');
            $table->timestamps();
        });

        DB::statement('ALTER TABLE venues ADD CONSTRAINT venues_check CHECK (capacity > 0)');
    }

    public function down(): void
    {
        Schema::dropIfExists('venues');
    }
};
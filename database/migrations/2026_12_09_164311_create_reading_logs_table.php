<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('reading_logs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('unit_id')->constrained('units')->restrictOnDelete();
            $table->foreignId('reader_user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('guided_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('book_id')->nullable()->constrained('books')->restrictOnDelete();
            $table->foreignId('book_copy_id')->nullable()->constrained('book_copies')->restrictOnDelete();
            $table->foreignId('reading_corner_id')->nullable()->constrained('reading_corners')->nullOnDelete();
            $table->string('custom_book_title')->nullable();
            $table->date('read_date')->index();
            $table->unsignedSmallInteger('duration_minutes')->nullable();
            $table->enum('reading_mode', ['guided', 'independent', 'class_visit'])->default('independent');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reading_logs');
    }
};

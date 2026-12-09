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
        Schema::create('returns', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('unit_id')->constrained('units')->restrictOnDelete();
            $table->foreignId('loan_id')->constrained('loans')->restrictOnDelete();
            $table->foreignId('loan_detail_id')->unique()->constrained('loan_details')->restrictOnDelete();
            $table->foreignId('received_by_user_id')->constrained('users')->restrictOnDelete();
            $table->timestamp('returned_at')->index();
            $table->unsignedSmallInteger('late_days')->default(0);
            $table->enum('book_condition', ['good', 'fair', 'damaged', 'lost'])->default('good');
            $table->decimal('fine_amount', 10, 2)->default(0.00);
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('returns');
    }
};

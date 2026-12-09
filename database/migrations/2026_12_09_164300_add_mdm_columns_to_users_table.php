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
        Schema::table('users', function (Blueprint $table): void {
            $table->unsignedBigInteger('mdm_user_id')->nullable()->unique()->after('id');
            $table->foreignId('unit_id')->nullable()->after('mdm_user_id')->constrained('units')->nullOnDelete();
            $table->string('username', 100)->nullable()->unique()->after('name');
            $table->string('email')->nullable()->change();
            $table->string('password')->nullable()->change();
            $table->string('mdm_role', 100)->nullable()->after('password');
            $table->string('role', 50)->default('siswa')->index()->after('mdm_role');
            $table->string('member_type', 50)->nullable()->after('role');
            $table->unsignedBigInteger('mdm_member_id')->nullable()->index()->after('member_type');
            $table->string('member_number', 50)->nullable()->index()->after('mdm_member_id');
            $table->boolean('is_active')->default(true)->after('member_number');
            $table->timestamp('last_synced_at')->nullable()->after('is_active');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropForeign(['unit_id']);
            $table->dropColumn([
                'mdm_user_id',
                'unit_id',
                'username',
                'mdm_role',
                'role',
                'member_type',
                'mdm_member_id',
                'member_number',
                'is_active',
                'last_synced_at',
            ]);
            $table->string('email')->nullable(false)->change();
            $table->string('password')->nullable(false)->change();
        });
    }
};

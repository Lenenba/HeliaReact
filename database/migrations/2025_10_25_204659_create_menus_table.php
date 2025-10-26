<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('menus', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->json('settings')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->unique('name');
        });

        Schema::create('menu_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('menu_id')->constrained()->cascadeOnDelete();

            $table->foreignId('parent_id')
                ->nullable()
                ->constrained('menu_items')
                ->cascadeOnDelete();

            $table->string('title');
            $table->string('url')->nullable();
            $table->string('route_name')->nullable();
            $table->json('route_params')->nullable();

            $table->boolean('is_active')->default(true);

            $table->unsignedInteger('order')->default(0);
            $table->string('path', 1024)->nullable();
            $table->unsignedSmallInteger('depth')->default(0)->index();

            $table->enum('target', ['self', 'blank'])->default('self');
            $table->string('rel')->nullable();
            $table->string('icon')->nullable();
            $table->json('visibility')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['menu_id', 'parent_id', 'order']);
        });

        DB::statement('CREATE INDEX menu_items_path_index ON menu_items (path(191))');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('menus');
        Schema::dropIfExists('menu_items');
    }
};

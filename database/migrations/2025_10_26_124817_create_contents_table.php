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
        Schema::create('contents', function (Blueprint $t) {
            $t->id();
            $t->string('type', 50)->index();                    // 'page','post',...
            $t->string('title');
            $t->string('slug')->index();                        // unique par type
            $t->enum('status', ['draft', 'scheduled', 'published', 'archived'])->default('draft')->index();
            $t->timestamp('published_at')->nullable()->index();
            $t->string('locale', 8)->nullable()->index();       // ex: 'fr','en'
            $t->text('excerpt')->nullable();
            $t->longText('body')->nullable();                   // markdown ou HTML
            $t->json('meta')->nullable();                       // seo_title, seo_desc, etc.
            $t->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
            $t->softDeletes();
            $t->unique(['type', 'slug']);
        });

        Schema::create('mediables', function (Blueprint $t) {
            $t->id();
            $t->foreignId('media_id')->constrained()->cascadeOnDelete();
            $t->morphs('mediable');                 // mediable_type, mediable_id
            $t->string('role', 32)->default('attachment'); // 'cover'|'gallery'|'attachment'
            $t->unsignedInteger('order')->default(0);
            $t->timestamps();
            $t->index(['mediable_type', 'mediable_id', 'role']);
        });

        Schema::create('tags', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->string('slug')->unique();
            $t->timestamps();
        });

        Schema::create('content_tag', function (Blueprint $t) {
            $t->foreignId('content_id')->constrained('contents')->cascadeOnDelete();
            $t->foreignId('tag_id')->constrained('tags')->cascadeOnDelete();
            $t->primary(['content_id', 'tag_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contents');
        Schema::dropIfExists('mediables');
        Schema::dropIfExists('content_tag');
        Schema::dropIfExists('tags');
        Schema::dropIfExists('content_media');
    }
};

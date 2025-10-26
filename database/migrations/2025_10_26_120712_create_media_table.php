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
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->string('title')->nullable();
            $table->string('alt')->nullable();
            $table->text('caption')->nullable();

            $table->enum('type', ['image', 'video', 'audio', 'document', 'other'])->index();
            $table->string('mime', 190)->index();
            $table->string('extension', 20)->nullable();
            $table->unsignedBigInteger('size_bytes');

            // images
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->string('dominant_color', 20)->nullable();

            // audio/vidéo
            $table->unsignedInteger('duration_ms')->nullable();

            // stockage
            $table->string('disk', 50)->default('media');
            $table->string('dir', 190);          // ex: 2025/10
            $table->string('filename', 190);     // ex: abc123.jpg
            $table->string('original_name', 255)->nullable();
            $table->string('sha256', 64)->index();

            $table->json('exif')->nullable();
            $table->json('meta')->nullable();

            $table->boolean('is_public')->default(true);
            $table->timestamp('published_at')->nullable();

            // audit minimal (si tu as users)
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamps();
            $table->softDeletes();

            $table->unique(['disk', 'dir', 'filename']);
        });

        Schema::create('media_conversions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('media_id')->constrained()->cascadeOnDelete();
            $table->string('name', 50); // thumb, preview, webp
            $table->string('disk', 50)->default('media');
            $table->string('path', 255); // storage relative path
            $table->string('mime', 190)->nullable();
            $table->string('extension', 20)->nullable();
            $table->unsignedBigInteger('size_bytes')->nullable();
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->timestamp('ready_at')->nullable();
            $table->timestamp('failed_at')->nullable();
            $table->timestamps();

            $table->unique(['media_id', 'name']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};

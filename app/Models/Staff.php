<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Staff extends Model
{
    protected $table = 'staff';

    protected $fillable = ['user_id', 'phone', 'position'];

    public function user(): BelongsTo{

        return $this->belongsTo(User::class);
    }

    public function events(): HasMany{
        return $this->hasMany(Event::class, 'organizer_id');
    }

}

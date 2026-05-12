package models

import "time"

// User adalah struktur data untuk tabel "users" di database
// GORM akan otomatis buat tabel berdasarkan struct ini
type User struct {
	ID        uint      `json:"id" gorm:"primaryKey;autoIncrement"`
	Name      string    `json:"name" gorm:"not null"`
	Email     string    `json:"email" gorm:"unique;not null"`
	Password  string    `json:"-" gorm:"not null"` // json:"-" berarti password tidak akan dikirim ke frontend
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	// Relasi: satu user bisa punya banyak URL
	URLs []URL `json:"urls,omitempty" gorm:"foreignKey:UserID"`
}
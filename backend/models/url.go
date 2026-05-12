package models

import "time"

// URL adalah struktur data untuk tabel "urls" di database
type URL struct {
	ID          uint      `json:"id" gorm:"primaryKey;autoIncrement"`
	UserID      uint      `json:"user_id" gorm:"not null"`
	Title       string    `json:"title" gorm:"not null"`
	OriginalURL string    `json:"original_url" gorm:"not null"`
	ShortCode   string    `json:"short_code" gorm:"unique;not null"` // contoh: "aB3xY9"
	QRCode      string    `json:"qr_code"`                           // disimpan sebagai base64 string
	ClickCount  int       `json:"click_count" gorm:"default:0"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`

	// Relasi: setiap URL dimiliki oleh satu User
	User User `json:"user,omitempty" gorm:"foreignKey:UserID"`
}
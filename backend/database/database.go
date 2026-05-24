package database

import (
	"fmt"
	"log"
	"short10/backend/config"
	"short10/backend/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

// DB adalah koneksi database yang bisa dipakai di seluruh aplikasi
var DB *gorm.DB

func Connect() {
	cfg := config.AppConfig

	// Membuat string koneksi ke PostgreSQL
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=require",
		cfg.DBHost,
		cfg.DBPort,
		cfg.DBUser,
		cfg.DBPassword,
		cfg.DBName,
	)

	// Membuka koneksi
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Gagal koneksi ke database: ", err)
	}

	log.Println("Berhasil terhubung ke database PostgreSQL")

	// Auto migrate: GORM otomatis buat tabel berdasarkan struct model
	err = db.AutoMigrate(&models.User{}, &models.URL{})
	if err != nil {
		log.Fatal("Gagal migrate database: ", err)
	}

	log.Println("Database migration selesai")

	DB = db
}

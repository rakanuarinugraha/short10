package main

import (
	"log"
	"short10/backend/config"
	"short10/backend/database"
	"short10/backend/handlers"
	"short10/backend/middleware"

	"github.com/gin-gonic/gin"
)

func main() {
	// 1. Load konfigurasi dari file .env
	config.LoadConfig()

	// 2. Koneksi ke database PostgreSQL
	database.Connect()

	// 3. Buat router Gin
	router := gin.Default()

	// 4. Konfigurasi CORS — supaya frontend Next.js bisa akses API ini
	router.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "http://localhost:3000")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")

		// Preflight request (browser nanya dulu sebelum kirim request beneran)
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	// =====================
	// ROUTE PUBLIK (tidak perlu login)
	// =====================

	// Auth routes
	router.POST("/api/register", handlers.Register)
	router.POST("/api/login", handlers.Login)

	// =====================
	// ROUTE PRIVAT (harus login, dilindungi middleware JWT)
	// =====================

	protected := router.Group("/api")
	protected.Use(middleware.AuthMiddleware())
	{
		// User profile
		protected.GET("/profile", handlers.GetProfile)

		// URL management
		protected.POST("/shorten", handlers.ShortenURL)
		protected.GET("/urls", handlers.GetMyURLs)
		protected.GET("/urls/:id", handlers.GetURLDetail)
		protected.PUT("/urls/:id", handlers.EditURL)
		protected.DELETE("/urls/:id", handlers.DeleteURL)
	}

	// Redirect route — saat user akses http://localhost:8080/aB3xY9
	router.GET("/:code", handlers.RedirectURL)

	// Custom 404 handler — supaya selalu return JSON bukan HTML
	router.NoRoute(func(c *gin.Context) {
		c.JSON(404, gin.H{"success": false, "message": "Route tidak ditemukan"})
	})

	// 5. Jalankan server
	port := config.AppConfig.AppPort
	log.Printf("Server berjalan di http://localhost:%s", port)
	log.Printf("Tekan Ctrl+C untuk berhenti")

	if err := router.Run(":" + port); err != nil {
		log.Fatal("Gagal menjalankan server: ", err)
	}
}

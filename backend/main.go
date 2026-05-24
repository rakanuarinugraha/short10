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
	config.LoadConfig()
	database.Connect()

	router := gin.Default()

	frontendURL := config.AppConfig.FrontendURL
	router.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", frontendURL)
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	router.POST("/api/register", handlers.Register)
	router.POST("/api/login", handlers.Login)

	protected := router.Group("/api")
	protected.Use(middleware.AuthMiddleware())
	{
		protected.GET("/profile", handlers.GetProfile)
		protected.POST("/shorten", handlers.ShortenURL)
		protected.GET("/urls", handlers.GetMyURLs)
		protected.GET("/urls/:id", handlers.GetURLDetail)
		protected.PUT("/urls/:id", handlers.EditURL)
		protected.DELETE("/urls/:id", handlers.DeleteURL)
	}

	router.GET("/:code", handlers.RedirectURL)

	router.NoRoute(func(c *gin.Context) {
		c.JSON(404, gin.H{"success": false, "message": "Route tidak ditemukan"})
	})

	port := config.AppConfig.AppPort
	log.Printf("Server berjalan di port %s", port)
	log.Printf("Tekan Ctrl+C untuk berhenti")

	if err := router.Run(":" + port); err != nil {
		log.Fatal("Gagal menjalankan server: ", err)
	}
}

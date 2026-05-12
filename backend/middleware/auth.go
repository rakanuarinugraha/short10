package middleware

import (
	"net/http"
	"short10/backend/config"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

// AuthMiddleware adalah fungsi penjaga — setiap request ke endpoint
// yang dilindungi HARUS membawa token JWT yang valid di header Authorization
func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Ambil header Authorization, formatnya: "Bearer <token>"
		authHeader := c.GetHeader("Authorization")

		if authHeader == "" {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"message": "Token tidak ditemukan, silakan login terlebih dahulu",
			})
			c.Abort() // Stop! Jangan lanjutkan ke handler berikutnya
			return
		}

		// Pisahkan kata "Bearer" dari token-nya
		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || parts[0] != "Bearer" {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"message": "Format token salah, gunakan format: Bearer <token>",
			})
			c.Abort()
			return
		}

		tokenString := parts[1]

		// Verifikasi token menggunakan JWT secret dari config
		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			return []byte(config.AppConfig.JWTSecret), nil
		})

		if err != nil || !token.Valid {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"message": "Token tidak valid atau sudah expired",
			})
			c.Abort()
			return
		}

		// Ambil data user dari token dan simpan di context Gin
		// supaya handler bisa mengaksesnya dengan c.Get("user_id")
		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"message": "Token tidak valid",
			})
			c.Abort()
			return
		}

		c.Set("user_id", uint(claims["user_id"].(float64)))
		c.Set("email", claims["email"].(string))

		c.Next() // Lanjutkan ke handler
	}
}

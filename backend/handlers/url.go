package handlers

import (
	"encoding/base64"
	"math/rand"
	"net/http"
	"regexp"
	"short10/backend/config"
	"short10/backend/database"
	"short10/backend/models"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/skip2/go-qrcode"
)

const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

var alphanumericRegex = regexp.MustCompile(`^[a-zA-Z0-9]{6,}$`)
var seededRand = rand.New(rand.NewSource(time.Now().UnixNano()))

func generateShortCode() string {
	code := make([]byte, 6)

	for i := range code {
		code[i] = charset[seededRand.Intn(len(charset))]
	}
	return string(code)
}

func isValidURL(url string) bool {
	return strings.HasPrefix(url, "http://") || strings.HasPrefix(url, "https://")
}

func generateQR(shortURL string) (string, error) {
	qrBytes, err := qrcode.Encode(shortURL, qrcode.Medium, 256)
	if err != nil {
		return "", err
	}
	return "data:image/png;base64," + base64.StdEncoding.EncodeToString(qrBytes), nil
}

type ShortenRequest struct {
	Title       string `json:"title" binding:"required"`
	OriginalURL string `json:"original_url" binding:"required"`
	CustomAlias string `json:"custom_alias"`
}

type EditURLRequest struct {
	Title       string `json:"title" binding:"required"`
	CustomAlias string `json:"custom_alias" binding:"required"`
}

func ShortenURL(c *gin.Context) {
	var req ShortenRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Data tidak valid: " + err.Error()})
		return
	}
	if !isValidURL(req.OriginalURL) {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "URL tidak valid, harus dimulai dengan http:// atau https://"})
		return
	}
	userID := c.GetUint("user_id")
	var shortCode string
	if req.CustomAlias != "" {
		if !alphanumericRegex.MatchString(req.CustomAlias) {
			c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Custom alias harus minimal 6 karakter dan hanya boleh huruf & angka (alphanumeric)"})
			return
		}
		var existing models.URL
		if database.DB.Where("short_code = ?", req.CustomAlias).First(&existing).Error == nil {
			c.JSON(http.StatusConflict, gin.H{"success": false, "message": "Custom alias '" + req.CustomAlias + "' sudah digunakan, coba yang lain"})
			return
		}
		shortCode = req.CustomAlias
	} else {
		for {
			shortCode = generateShortCode()
			var existing models.URL
			if database.DB.Where("short_code = ?", shortCode).First(&existing).Error != nil {
				break
			}
		}
	}
	shortURL := config.AppConfig.BaseURL + "/" + shortCode
	qrBase64, err := generateQR(shortURL)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Gagal membuat QR Code"})
		return
	}
	url := models.URL{UserID: userID, Title: req.Title, OriginalURL: req.OriginalURL, ShortCode: shortCode, QRCode: qrBase64}
	if err := database.DB.Create(&url).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Gagal menyimpan URL"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{
		"success": true, "message": "URL berhasil dipersingkat",
		"data": gin.H{"id": url.ID, "title": url.Title, "original_url": url.OriginalURL, "short_url": shortURL, "short_code": url.ShortCode, "qr_code": url.QRCode, "click_count": url.ClickCount, "created_at": url.CreatedAt},
	})
}

func GetMyURLs(c *gin.Context) {
	userID := c.GetUint("user_id")
	var urls []models.URL
	if err := database.DB.Where("user_id = ?", userID).Order("created_at desc").Find(&urls).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Gagal mengambil data URL"})
		return
	}
	baseURL := config.AppConfig.BaseURL
	type URLResponse struct {
		ID          uint      `json:"id"`
		Title       string    `json:"title"`
		OriginalURL string    `json:"original_url"`
		ShortURL    string    `json:"short_url"`
		ShortCode   string    `json:"short_code"`
		QRCode      string    `json:"qr_code"`
		ClickCount  int       `json:"click_count"`
		CreatedAt   time.Time `json:"created_at"`
	}
	var response []URLResponse
	for _, u := range urls {
		response = append(response, URLResponse{ID: u.ID, Title: u.Title, OriginalURL: u.OriginalURL, ShortURL: baseURL + "/" + u.ShortCode, ShortCode: u.ShortCode, QRCode: u.QRCode, ClickCount: u.ClickCount, CreatedAt: u.CreatedAt})
	}
	if response == nil {
		response = []URLResponse{}
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": response})
}

func GetURLDetail(c *gin.Context) {
	userID := c.GetUint("user_id")
	urlID := c.Param("id")
	var url models.URL
	if err := database.DB.Where("id = ? AND user_id = ?", urlID, userID).First(&url).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "URL tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    gin.H{"id": url.ID, "title": url.Title, "original_url": url.OriginalURL, "short_url": config.AppConfig.BaseURL + "/" + url.ShortCode, "short_code": url.ShortCode, "qr_code": url.QRCode, "click_count": url.ClickCount, "created_at": url.CreatedAt},
	})
}

func EditURL(c *gin.Context) {
	userID := c.GetUint("user_id")
	urlID := strings.TrimSpace(c.Param("id"))
	// Validasi bahwa ID adalah angka murni
	if _, err := strconv.Atoi(urlID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "ID tidak valid"})
		return
	}
	var req EditURLRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Data tidak valid: " + err.Error()})
		return
	}
	if !alphanumericRegex.MatchString(req.CustomAlias) {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Custom alias harus minimal 6 karakter dan hanya boleh huruf & angka"})
		return
	}
	var url models.URL
	if err := database.DB.Where("id = ? AND user_id = ?", urlID, userID).First(&url).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "URL tidak ditemukan"})
		return
	}
	if req.CustomAlias != url.ShortCode {
		var existing models.URL
		if database.DB.Where("short_code = ? AND id != ?", req.CustomAlias, urlID).First(&existing).Error == nil {
			c.JSON(http.StatusConflict, gin.H{"success": false, "message": "Custom alias '" + req.CustomAlias + "' sudah digunakan, coba yang lain"})
			return
		}
	}
	newShortURL := config.AppConfig.BaseURL + "/" + req.CustomAlias
	newQR := url.QRCode
	if req.CustomAlias != url.ShortCode {
		qr, err := generateQR(newShortURL)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Gagal generate ulang QR Code"})
			return
		}
		newQR = qr
	}
	if err := database.DB.Model(&url).Updates(map[string]interface{}{"title": req.Title, "short_code": req.CustomAlias, "qr_code": newQR}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Gagal mengupdate URL"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true, "message": "URL berhasil diupdate",
		"data": gin.H{"id": url.ID, "title": req.Title, "original_url": url.OriginalURL, "short_url": newShortURL, "short_code": req.CustomAlias, "qr_code": newQR, "click_count": url.ClickCount, "created_at": url.CreatedAt},
	})
}

func DeleteURL(c *gin.Context) {
	userID := c.GetUint("user_id")
	urlID := strings.TrimSpace(c.Param("id"))
	if _, err := strconv.Atoi(urlID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "ID tidak valid"})
		return
	}
	var url models.URL
	if err := database.DB.Where("id = ? AND user_id = ?", urlID, userID).First(&url).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "URL tidak ditemukan"})
		return
	}
	if err := database.DB.Delete(&url).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Gagal menghapus URL"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "message": "URL berhasil dihapus"})
}

func RedirectURL(c *gin.Context) {
	shortCode := c.Param("code")
	var url models.URL
	if err := database.DB.Where("short_code = ?", shortCode).First(&url).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "URL tidak ditemukan"})
		return
	}
	database.DB.Model(&url).UpdateColumn("click_count", url.ClickCount+1)
	c.Redirect(http.StatusFound, url.OriginalURL)
}

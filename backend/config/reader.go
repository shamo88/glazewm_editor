package config

import (
	"fmt"
	"os"
	"path/filepath"

	"gopkg.in/yaml.v3"
)

// Config paths for GlazeWM
var (
	DefaultConfigPaths = []string{
		filepath.Join(os.Getenv("USERPROFILE"), ".glzr", "glazewm", "config.yaml"),
		filepath.Join(os.Getenv("APPDATA"), "glazewm", "config.yaml"),
	}
)

// ReadConfig reads the GlazeWM configuration from the default location or specified path
func ReadConfig(configPath string) (string, error) {
	path := configPath
	if path == "" {
		path = FindConfigPath()
	}

	if path == "" {
		return "", fmt.Errorf("could not find GlazeWM config file")
	}

	content, err := os.ReadFile(path)
	if err != nil {
		return "", fmt.Errorf("failed to read config file: %w", err)
	}

	return string(content), nil
}

// FindConfigPath finds the first existing GlazeWM config file path
func FindConfigPath() string {
	for _, path := range DefaultConfigPaths {
		if _, err := os.Stat(path); err == nil {
			return path
		}
	}
	return ""
}

// ParseConfig parses YAML content into a map structure
func ParseConfig(content string) (map[string]interface{}, error) {
	var config map[string]interface{}
	if err := yaml.Unmarshal([]byte(content), &config); err != nil {
		return nil, fmt.Errorf("failed to parse YAML: %w", err)
	}
	return config, nil
}

// GetConfigPath returns the current config file path
func GetConfigPath() string {
	path := FindConfigPath()
	if path == "" {
		// Return default path if no config exists
		return DefaultConfigPaths[0]
	}
	return path
}

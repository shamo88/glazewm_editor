package config

import (
	"fmt"

	"gopkg.in/yaml.v3"
)

// ValidationError represents a configuration validation error
type ValidationError struct {
	Field   string
	Message string
}

func (e *ValidationError) Error() string {
	return fmt.Sprintf("%s: %s", e.Field, e.Message)
}

// ValidateConfig validates the YAML configuration
func ValidateConfig(content string) error {
	var config map[string]interface{}
	if err := yaml.Unmarshal([]byte(content), &config); err != nil {
		return fmt.Errorf("invalid YAML syntax: %w", err)
	}

	// Check for required fields
	if config == nil {
		return fmt.Errorf("config is empty")
	}

	// Validate general section if present
	if general, ok := config["general"].(map[string]interface{}); ok {
		if err := validateGeneral(general); err != nil {
			return err
		}
	}

	// Validate gaps section if present
	if gaps, ok := config["gaps"].(map[string]interface{}); ok {
		if err := validateGaps(gaps); err != nil {
			return err
		}
	}

	return nil
}

func validateGeneral(general map[string]interface{}) error {
	// Validate hide_method if present
	if hideMethod, ok := general["hide_method"].(string); ok {
		validMethods := map[string]bool{
			"cloak":            true,
			"hide":             true,
			"place_in_corner":  true,
		}
		if !validMethods[hideMethod] {
			return &ValidationError{
				Field:   "general.hide_method",
				Message: fmt.Sprintf("invalid value: %s", hideMethod),
			}
		}
	}
	return nil
}

func validateGaps(gaps map[string]interface{}) error {
	// Validate inner_gap format
	if innerGap, ok := gaps["inner_gap"].(string); ok {
		if !isValidGapValue(innerGap) {
			return &ValidationError{
				Field:   "gaps.inner_gap",
				Message: fmt.Sprintf("invalid gap value: %s (expected format: Npx)", innerGap),
			}
		}
	}

	// Validate outer_gap if present
	if outerGap, ok := gaps["outer_gap"].(map[string]interface{}); ok {
		for key, value := range outerGap {
			if gapValue, ok := value.(string); ok {
				if !isValidGapValue(gapValue) {
					return &ValidationError{
						Field:   fmt.Sprintf("gaps.outer_gap.%s", key),
						Message: fmt.Sprintf("invalid gap value: %s", gapValue),
					}
				}
			}
		}
	}

	return nil
}

func isValidGapValue(value string) bool {
	// Simple validation: should end with "px" and have a number before it
	if len(value) < 3 {
		return false
	}
	if value[len(value)-2:] != "px" {
		return false
	}
	// Check that the prefix is a valid number
	for i := 0; i < len(value)-2; i++ {
		if value[i] < '0' || value[i] > '9' {
			return false
		}
	}
	return true
}

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { db } from "../config";
import { useTheme } from "../context/ThemeContext";

const EditProfileModal = ({ visible, onClose, onProfileUpdated }) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [loading, setLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    username: "",
    height: "",
    age: "",
    activityLevel: "",
    sleepHours: "",
    stressLevel: "",
    smokingStatus: "",
    alcoholUse: "",
    healthConditions: "",
  });

  // Activity level options
  const activityLevels = ["Low", "Medium", "High", "Very High"];
  const smokingOptions = ["Never", "Former", "Occasional", "Regular"];
  const alcoholOptions = ["Never", "Occasional", "Moderate", "Heavy"];

  // Load current user data when modal opens
  useEffect(() => {
    if (visible && user) {
      loadUserData();
    }
  }, [visible, user]);

  const loadUserData = async () => {
    try {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setFormData({
          username: data.username || "",
          height: data.height?.toString() || "",
          age: data.age?.toString() || "",
          activityLevel: data.activityLevel || "Medium",
          sleepHours: data.sleepHours?.toString() || "",
          stressLevel: data.stressLevel?.toString() || "",
          smokingStatus: data.smokingStatus || "Never",
          alcoholUse: data.alcoholUse || "Never",
          healthConditions: data.healthConditions || "",
        });
      }
    } catch (error) {
      console.error("Error loading user data:", error);
      Alert.alert("Error", "Failed to load profile data");
    }
  };

  const handleSave = async () => {
    // Validation
    if (!formData.username.trim()) {
      Alert.alert("Error", "Username is required");
      return;
    }
    
    if (formData.height && (isNaN(formData.height) || formData.height < 100 || formData.height > 250)) {
      Alert.alert("Error", "Please enter a valid height (100-250 cm)");
      return;
    }
    
    if (formData.age && (isNaN(formData.age) || formData.age < 10 || formData.age > 120)) {
      Alert.alert("Error", "Please enter a valid age (10-120 years)");
      return;
    }

    if (formData.sleepHours && (isNaN(formData.sleepHours) || formData.sleepHours < 1 || formData.sleepHours > 24)) {
      Alert.alert("Error", "Please enter valid sleep hours (1-24)");
      return;
    }

    if (formData.stressLevel && (isNaN(formData.stressLevel) || formData.stressLevel < 1 || formData.stressLevel > 10)) {
      Alert.alert("Error", "Please enter a valid stress level (1-10)");
      return;
    }

    setLoading(true);
    try {
      const updateData = {
        username: formData.username.trim(),
        height: formData.height ? parseInt(formData.height) : null,
        age: formData.age ? parseInt(formData.age) : null,
        activityLevel: formData.activityLevel,
        sleepHours: formData.sleepHours ? parseInt(formData.sleepHours) : null,
        stressLevel: formData.stressLevel ? parseInt(formData.stressLevel) : null,
        smokingStatus: formData.smokingStatus,
        alcoholUse: formData.alcoholUse,
        healthConditions: formData.healthConditions.trim(),
        updatedAt: new Date(),
      };

      // Remove null values
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === null || updateData[key] === "") {
          delete updateData[key];
        }
      });

      await updateDoc(doc(db, "users", user.uid), updateData);
      
      Alert.alert("Success", "Profile updated successfully!");
      onProfileUpdated?.();
      onClose();
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Failed to update profile. Please try again.");
    }
    setLoading(false);
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Edit Profile</Text>
          <TouchableOpacity 
            onPress={handleSave} 
            style={styles.saveButton}
            disabled={loading}
          >
            <Text style={styles.saveText}>{loading ? "Saving..." : "Save"}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Personal Information Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>👤 Personal Information</Text>
          </View>

          {/* Username */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>✏️ Username *</Text>
            <TextInput
              style={styles.input}
              value={formData.username}
              onChangeText={(value) => updateFormData("username", value)}
              placeholder="Enter your username"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          {/* Height & Age Row */}
          <View style={styles.rowContainer}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>📏 Height (cm)</Text>
              <TextInput
                style={styles.input}
                value={formData.height}
                onChangeText={(value) => updateFormData("height", value)}
                placeholder="Height"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>🎂 Age</Text>
              <TextInput
                style={styles.input}
                value={formData.age}
                onChangeText={(value) => updateFormData("age", value)}
                placeholder="Age"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Lifestyle Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🏃‍♂️ Lifestyle & Health</Text>
          </View>

          {/* Activity Level */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>🏋️‍♀️ Activity Level</Text>
            <View style={styles.optionsContainer}>
              {activityLevels.map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.optionButton,
                    formData.activityLevel === level && styles.optionButtonSelected
                  ]}
                  onPress={() => updateFormData("activityLevel", level)}
                >
                  <Text style={[
                    styles.optionText,
                    formData.activityLevel === level && styles.optionTextSelected
                  ]}>
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Sleep & Stress Row */}
          <View style={styles.rowContainer}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>😴 Sleep Hours</Text>
              <TextInput
                style={styles.input}
                value={formData.sleepHours}
                onChangeText={(value) => updateFormData("sleepHours", value)}
                placeholder="Hours"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>😰 Stress (1-10)</Text>
              <TextInput
                style={styles.input}
                value={formData.stressLevel}
                onChangeText={(value) => updateFormData("stressLevel", value)}
                placeholder="Level"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Habits Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🚭 Habits & Lifestyle</Text>
          </View>

          {/* Smoking Status */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>🚬 Smoking Status</Text>
            <View style={styles.optionsContainer}>
              {smokingOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    formData.smokingStatus === option && styles.optionButtonSelected
                  ]}
                  onPress={() => updateFormData("smokingStatus", option)}
                >
                  <Text style={[
                    styles.optionText,
                    formData.smokingStatus === option && styles.optionTextSelected
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Alcohol Use */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>🍷 Alcohol Use</Text>
            <View style={styles.optionsContainer}>
              {alcoholOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    formData.alcoholUse === option && styles.optionButtonSelected
                  ]}
                  onPress={() => updateFormData("alcoholUse", option)}
                >
                  <Text style={[
                    styles.optionText,
                    formData.alcoholUse === option && styles.optionTextSelected
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Health Conditions Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🏥 Health Information</Text>
          </View>

          {/* Health Conditions */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>💊 Health Conditions & Medications</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.healthConditions}
              onChangeText={(value) => updateFormData("healthConditions", value)}
              placeholder="Enter any health conditions, medications, or medical notes..."
              placeholderTextColor={theme.colors.textSecondary}
              multiline
              numberOfLines={4}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
    backgroundColor: "#F8FBFF", // Very light blue background
    borderBottomWidth: 2,
    borderBottomColor: "#E3F2FD", // Light blue border
    paddingTop: Platform.OS === "ios" ? 60 : theme.spacing.lg,
    ...theme.shadows.medium,
    elevation: 6,
  },
  title: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    letterSpacing: 0.5,
  },
  cancelButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.medium,
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: "#B3D4FC", // Light blue border
  },
  cancelText: {
    fontSize: theme.typography.sizes.md,
    color: "#4A90E2", // Blue text
    fontWeight: theme.typography.weights.semibold,
  },
  saveButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.medium,
    backgroundColor: "#4A90E2", // Beautiful blue save button
    minWidth: 80,
    alignItems: "center",
    ...theme.shadows.small,
    elevation: 3,
  },
  saveText: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.background,
    fontWeight: theme.typography.weights.bold,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  sectionHeader: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: "#FFFFFF",
    textAlign: "center",
    letterSpacing: 0.5,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    backgroundColor: "#4A90E2", // Beautiful blue background
    borderRadius: theme.borderRadius.large,
    ...theme.shadows.medium,
    elevation: 4,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  halfWidth: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: theme.spacing.xl,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.large,
    padding: theme.spacing.lg,
    ...theme.shadows.medium,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#E3F2FD", // Very light blue border
  },
  label: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: "#4A90E2", // Beautiful blue color
    marginBottom: theme.spacing.md,
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 2,
    borderColor: "#B3D4FC", // Light blue border
    borderRadius: theme.borderRadius.large,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
    fontWeight: theme.typography.weights.medium,
    ...theme.shadows.small,
    elevation: 2,
    minHeight: 50,
  },
  textArea: {
    height: 120,
    textAlignVertical: "top",
    paddingTop: theme.spacing.lg,
    lineHeight: 24,
  },
  optionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
    justifyContent: "center",
  },
  optionButton: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.large,
    borderWidth: 2,
    borderColor: "#B3D4FC", // Light blue border
    backgroundColor: theme.colors.background,
    minWidth: 90,
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadows.medium,
    elevation: 3,
    minHeight: 45,
  },
  optionButtonSelected: {
    backgroundColor: "#4A90E2", // Beautiful blue background
    borderColor: "#4A90E2", // Beautiful blue border
    transform: [{ scale: 1.08 }],
    ...theme.shadows.large,
    elevation: 6,
    shadowColor: "#4A90E2", // Blue shadow
    shadowOpacity: 0.4,
  },
  optionText: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text,
    fontWeight: theme.typography.weights.semibold,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  optionTextSelected: {
    color: theme.colors.background,
    fontWeight: theme.typography.weights.bold,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export default EditProfileModal;

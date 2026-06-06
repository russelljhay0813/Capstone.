import { notifyGradePosted, notifyPaymentReceived, notifyScheduleChange } from "@/lib/notification-triggers";

/**
 * Demo function to create sample notifications for testing
 * Call this from your browser console or from a test component
 */
export async function createSampleNotifications(userId: string) {
  try {
    // Grade posted notification
    await notifyGradePosted(userId, "Advanced Web Development");

    // Payment received notification
    await notifyPaymentReceived(userId, 25000, "Tuition payment received");

    // Schedule change notification
    await notifyScheduleChange(userId, "Data Structures", "Changed from MWF 10:00 AM to TuTh 2:00 PM, Room 301");

    console.log("Sample notifications created successfully!");
  } catch (error) {
    console.error("Error creating sample notifications:", error);
  }
}

// Usage: In browser console, run:
// import { createSampleNotifications } from '@/lib/demo-notifications';
// createSampleNotifications('1'); // for student user

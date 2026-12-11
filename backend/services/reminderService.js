
import cron from 'node-cron';
import Interview from '../models/Interview.js';
import Notification from '../models/Notification.js';

// Create 1-Day and 1-Hour Interview Reminders
export const createInterviewReminders = async (interview) => {
  const interviewDateTime = new Date(interview.interviewDate);
  const [time, period] = interview.interviewTime.split(' ');
  const [hours, minutes] = time.split(':').map(Number);

  let hour24 = hours;

  if (period?.toUpperCase() === 'PM' && hours !== 12) {
    hour24 += 12;
  }

  if (period?.toUpperCase() === 'AM' && hours === 12) {
    hour24 = 0;
  }

  interviewDateTime.setHours(hour24, minutes || 0, 0, 0);

  const reminders = [
    {
      type: '1_DAY',
      scheduledFor: new Date(
        interviewDateTime.getTime() - 24 * 60 * 60 * 1000
      ),
      title: 'Interview Tomorrow',
      message: `Your ${interview.company} interview is tomorrow.`,
    },
    {
      type: '1_HOUR',
      scheduledFor: new Date(
        interviewDateTime.getTime() - 60 * 60 * 1000
      ),
      title: 'Interview in 1 Hour',
      message: `Your ${interview.company} interview starts in 1 hour.`,
    },
  ];

  for (const reminder of reminders) {
    if (reminder.scheduledFor > new Date()) {
      await Notification.findOneAndUpdate(
        {
          interview: interview._id,
          type: reminder.type,
        },
        {
          user: interview.user,
          interview: interview._id,
          ...reminder,
          isRead: false,
          isSent: false,
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        }
      );
    }
  }
};

// Create 1-Minute Test Reminder
export const createTestReminder = async (interview) => {
  const scheduledFor = new Date(Date.now() + 60 * 1000);

  const notification = await Notification.findOneAndUpdate(
    {
      interview: interview._id,
      type: 'TEST',
    },
    {
      user: interview.user,
      interview: interview._id,
      title: 'Test Interview Reminder',
      message: `Test reminder: Your ${interview.company} interview reminder is working!`,
      type: 'TEST',
      scheduledFor,
      isRead: false,
      isSent: false,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  return notification;
};

// Start Automatic Reminder Scheduler
export const startReminderScheduler = () => {
  cron.schedule(
    '* * * * *',
    async () => {
      try {
        const now = new Date();

        const dueReminders = await Notification.find({
          scheduledFor: { $lte: now },
          isSent: false,
        }).limit(100);

        for (const reminder of dueReminders) {
          const updated = await Notification.findOneAndUpdate(
            {
              _id: reminder._id,
              isSent: false,
            },
            {
              isSent: true,
            },
            {
              new: true,
            }
          );

          if (updated) {
            console.log(
              `Interview reminder: ${updated.message}`
            );
          }
        }
      } catch (error) {
        console.error(
          'Reminder scheduler error:',
          error.message
        );
      }
    },
    {
      timezone: 'Asia/Kolkata',
      noOverlap: true,
    }
  );

  console.log('Interview reminder scheduler started.');
};

export const INITIAL_CONVERSATIONS = [
  {
    id: "1",
    title: "How can I reset my password?",
    time: "2:30 PM",
  },
  {
    id: "2",
    title: "What is your refund policy?",
    time: "1:45 PM",
  },
  {
    id: "3",
    title: "How long does shipping take?",
    time: "Yesterday",
  },
  {
    id: "4",
    title: "Do you offer international shipping?",
    time: "Yesterday",
  },
  {
    id: "5",
    title: "My payment failed, what to do?",
    time: "2 days ago",
  },
  {
    id: "6",
    title: "How can I track my order?",
    time: "3 days ago",
  },
  {
    id: "7",
    title: "Can I change my order?",
    time: "3 days ago",
  },
];

export const INITIAL_MESSAGES = {
  "1": [
    {
      id: "m1",
      sender: "user",
      text: "How can I reset my password?",
      time: "2:30 PM",
      read: true,
    },
    {
      id: "m2",
      sender: "ai",
      text: "You can reset your password by going to the login page and clicking on the “Forgot password?” link. Follow the instructions sent to your registered email address to create a new password.",
      time: "2:30 PM",
      liked: null,
    },
    {
      id: "m3",
      sender: "user",
      text: "Can you explain it in simple words?",
      time: "2:31 PM",
      read: true,
    },
    {
      id: "m4",
      sender: "ai",
      text: "Sure! Just go to the login page and click on “Forgot password?”. We will send you an email with a link. Open that email and click the link. Then you can set a new password.",
      time: "2:31 PM",
      liked: null,
    },
  ],
};

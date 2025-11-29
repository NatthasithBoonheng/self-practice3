const now = new Date();
console.log("Current:", now);

const year = now.getFullYear();
const month = now.getMonth() + 1;
const day = now.getDate();
const hour = now.getHours();
const minute = now.getMinutes();
const second = now.getSeconds();
console.log(`${year}-${month}-${day} ${hour}:${minute}:${second}`);

const birthday = new Date("1998-05-20T10:30:00");
console.log("Birthday:", birthday);

const timestamp = now.getTime();
console.log("Timestamp:", timestamp);

const fromTimestamp = new Date(timestamp);
console.log("From Timestamp:", fromTimestamp);

const diffMs = now - birthday;
const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
console.log("Days Difference:", diffDays);

const nextWeek = new Date(now);
nextWeek.setDate(now.getDate() + 7);
console.log("Next Week:", nextWeek);

const formatted = new Intl.DateTimeFormat("th-TH", {
  dateStyle: "full",
  timeStyle: "medium"
}).format(now);
console.log("Formatted:", formatted);

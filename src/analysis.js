const rules = [
  { id: 'authority', pattern: /\b(?:digital arrest|arrest warrant|police custody|(?:police|customs|cbi|rbi) officer)\b/i },
  { id: 'isolation', pattern: /\b(?:stay on (?:this |the )?(?:call|line)|(?:do not|don't) (?:hang up|tell anyone)|keep this (?:secret|confidential))\b/i },
  { id: 'payment', pattern: /\b(?:transfer (?:the )?money|safe account|(?:pay|send|transfer)\s*(?:₹|rs\.?|inr)\s*\d[\d,]*(?:\.\d{1,2})?|refundable deposit|verification fee)\b/i },
  { id: 'credentials', pattern: /\b(?:share|send|tell me|provide|confirm)\s+(?:(?:the|your|this|us)\s+)?(?:otp|upi pin|password|cvv)\b/i },
  { id: 'pressure', pattern: /\b(?:within \d+ minutes?|final warning|act now|immediate(?:ly)? or|your account will be blocked)\b/i },
];

export function analyze(message) {
  const hits = [];
  for (const { id, pattern } of rules) {
    const match = pattern.exec(message);
    if (!match) continue;
    hits.push({ id, evidence: match[0], start: match.index, end: match.index + match[0].length });
  }
  return hits.sort((left, right) => left.start - right.start);
}

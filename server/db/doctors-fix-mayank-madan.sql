-- Dr. Mayank Madan (Senior Consultant, GI & Bariatric Surgery) was filed
-- under Oncology Care, so he appeared in the Oncology doctors list. Moved to
-- General Surgery, matching the other GI & Bariatric surgeons. Already
-- applied to the live database on 2026-11-29; kept here as a record.
update doctors set specialty = 'General Surgery' where slug = 'dr-mayank-madan';

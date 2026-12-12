-- =====================================================================
--  SeeU — migration 0018: storage hardening
--  * "photos" and "avatars" only accept JPEG: the app re-encodes every
--    picture to JPEG before uploading (lib/data/api.dart, compressImage),
--    so anything else is not coming from the app.
--  * Files already stored are not touched. Re-runnable.
-- =====================================================================

update storage.buckets
   set allowed_mime_types = array['image/jpeg']
 where id in ('photos', 'avatars');

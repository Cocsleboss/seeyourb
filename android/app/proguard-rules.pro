# R8 rules of the app (release builds). Libraries ship their own; this file only fills gaps.

# Room creates its generated databases (<Name>_Impl) by reflection, with the no-argument
# constructor. Room's own rule keeps the classes but, in R8 full mode, not that constructor:
# WorkManager's WorkDatabase_Impl (pulled in by google_mobile_ads) lost it and release
# builds crashed at launch with NoSuchMethodException: WorkDatabase_Impl.<init>.
-keep class * extends androidx.room.RoomDatabase { <init>(); }

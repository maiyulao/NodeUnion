plugins {
    id("com.android.application")
    id("kotlin-android")
    id("dev.flutter.flutter-gradle-plugin")
    id("com.google.gms.google-services") apply false
    id("com.google.firebase.crashlytics") apply false
}

import java.util.Properties

if (file("google-services.json").isFile) {
    apply(plugin = "com.google.gms.google-services")
    apply(plugin = "com.google.firebase.crashlytics")
}

val adMobAppId = rootProject.file("admob-app-id.txt")
    .takeIf { it.isFile }?.readText()?.trim() ?: "ca-app-pub-3940256099942544~3347511713"

val keystorePropertiesFile = rootProject.file("key.properties")
val keystoreProperties = Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(keystorePropertiesFile.inputStream())
}

// The GitHub release publishes ABI-specific APKs. Store bundles must never
// include the sideload permission, provider or the APK installer.
val githubApk = providers.gradleProperty("split-per-abi").orNull == "true"

android {
    sourceSets {
        val channel = if (githubApk) "direct" else "play"
        getByName("main").java.srcDir("src/$channel/kotlin")
        if (githubApk) {
            getByName("release").manifest.srcFile("src/direct/AndroidManifest.xml")
            getByName("release").res.srcDir("src/direct/res")
        }
    }

    namespace = "com.jichanglianmeng.app"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = JavaVersion.VERSION_17.toString()
    }

    defaultConfig {
        applicationId = "com.jichanglianmeng.app"
        manifestPlaceholders["nodeUnionAdMobAppId"] = adMobAppId
        minSdk = flutter.minSdkVersion
        targetSdk = flutter.targetSdkVersion
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }

    signingConfigs {
        create("release") {
            if (keystorePropertiesFile.exists()) {
                keyAlias = keystoreProperties.getProperty("keyAlias")
                keyPassword = keystoreProperties.getProperty("keyPassword")
                storeFile = file(keystoreProperties.getProperty("storeFile"))
                storePassword = keystoreProperties.getProperty("storePassword")
            }
        }
    }

    buildTypes {
        release {
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.getByName("release")
        }
    }
}

flutter {
    source = "../.."
}
dependencies {
    if (!githubApk) implementation("com.google.android.play:app-update:2.1.0")
    implementation(project(":service"))
    implementation(project(":common"))
    implementation(libs.core.splashscreen)
    implementation(libs.gson)
    implementation(libs.smali.dexlib2) {
        exclude(group = "com.google.guava", module = "guava")
    }
    implementation(platform(libs.firebase.bom))
    implementation(libs.firebase.crashlytics.ndk)
    implementation(libs.firebase.analytics)
}

// Local package validation can skip the network-only mapping upload.
// Release builds keep uploading unless this Gradle property is explicitly set.
tasks.matching { it.name == "uploadCrashlyticsMappingFileRelease" }.configureEach {
    onlyIf {
        providers.gradleProperty("nodeunionSkipCrashlyticsUpload").orNull != "true"
    }
}

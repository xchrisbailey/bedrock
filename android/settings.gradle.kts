// Compiles the generated Compose tokens (dist/android/BedrockTokens.kt) as an
// Android library, so CI catches Kotlin that doesn't build.
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "bedrock"

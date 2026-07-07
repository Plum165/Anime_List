use tauri_plugin_sql::{Migration, MigrationKind};

fn migrations() -> Vec<Migration> {
    vec![
        Migration {
            version: 1,
            description: "core_schema",
            sql: include_str!("../migrations/0001_core_schema.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "collections",
            sql: include_str!("../migrations/0002_collections.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "import_tracking",
            sql: include_str!("../migrations/0003_import_tracking.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 4,
            description: "settings",
            sql: include_str!("../migrations/0004_settings.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 5,
            description: "artwork_and_recommendations",
            sql: include_str!("../migrations/0005_artwork_and_recommendations.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 6,
            description: "prefer_english_titles",
            sql: include_str!("../migrations/0006_prefer_english_titles.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 7,
            description: "watch_status",
            sql: include_str!("../migrations/0007_watch_status.sql"),
            kind: MigrationKind::Up,
        },
    ]
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:anime_vault.db", migrations())
                .build(),
        )
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

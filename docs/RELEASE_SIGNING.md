# Signer la version Play Store (clé d'upload)

Sans clé, `flutter build appbundle --release` signe avec la clé **debug** : ça marche pour tester,
mais Google Play refuse le fichier. À faire **une seule fois**.

## 1. Créer la clé (en dehors du repo)

```sh
export JAVA_HOME="$HOME/development/jdk/jdk-21.0.13.1+2/Contents/Home"
mkdir -p ~/seeu-keys
"$JAVA_HOME/bin/keytool" -genkey -v -keystore ~/seeu-keys/upload-keystore.jks \
  -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

Choisis un mot de passe solide et note-le dans ton gestionnaire de mots de passe.
**Sauvegarde le fichier `.jks`** ailleurs (clé USB, coffre chiffré) : si tu le perds,
il faudra demander une réinitialisation à Google.

## 2. `android/key.properties` (ignoré par git)

```properties
storePassword=<mot de passe>
keyPassword=<mot de passe>
keyAlias=upload
storeFile=/Users/<toi>/seeu-keys/upload-keystore.jks
```

`android/app/build.gradle.kts` le lit automatiquement. Vérifie avec `git status` que le fichier
n'apparaît pas (il est dans `.gitignore`, comme `*.jks`).

## 3. Construire et publier

```sh
flutter build appbundle --release --dart-define-from-file=config/env.json
```

Dans la Play Console, garde **Play App Signing** activé (option par défaut) : Google garde la vraie
clé de signature, la tienne ne sert qu'à envoyer les mises à jour.

## 4. Après le premier envoi

La Play Console affiche l'empreinte **SHA-256 de la clé de signature de l'app** (Configuration →
Intégrité de l'app). Ajoute-la dans `deeplinks/assetlinks.json` (et la copie dans SeeU_WebSite),
sinon les liens https du site n'ouvriront pas l'app installée depuis le Store.

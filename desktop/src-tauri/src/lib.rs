//! Atalaia — aplicativo de desktop.
//!
//! Uma janela que abre a tela do Atalaia na própria Wikipédia
//! (Especial:Página em branco/Atalaia), com a sessão da pessoa (o login é o da
//! wiki, feito dentro da janela). O código do Atalaia é o mesmo da wiki: o script
//! `injetar.js` carrega o carregador publicado (e, se a pessoa quiser, o do Ronda)
//! quando a página abre, sem precisar mexer no common.js.
//!
//! O aplicativo só navega pelos sites da Wikimedia; qualquer outra ligação abre
//! no navegador padrão. A página da wiki só pode pedir ao aplicativo notificações
//! e abrir ligações (capabilities/wiki.json).

use tauri::{Url, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_opener::OpenerExt;

/// Tela do Atalaia na pt.wikipedia
const ENDERECO: &str = "https://pt.wikipedia.org/wiki/Especial:P%C3%A1gina_em_branco/Atalaia";

/// Executado em cada página, antes dos scripts dela
const INJETAR: &str = include_str!("injetar.js");

/// Domínios em que a janela pode navegar (a wiki e o login unificado)
const PERMITIDOS: [&str; 4] = ["wikipedia.org", "wikimedia.org", "wikidata.org", "mediawiki.org"];

fn permitido(url: &Url) -> bool {
    match url.scheme() {
        "https" => url.host_str().is_some_and(|host| {
            PERMITIDOS
                .iter()
                .any(|d| host == *d || host.ends_with(&format!(".{d}")))
        }),
        // Páginas internas do próprio WebView
        "about" | "data" | "blob" | "tauri" => true,
        _ => false,
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let fora = app.handle().clone();
            let endereco = ENDERECO.parse().expect("endereço do Atalaia inválido");

            WebviewWindowBuilder::new(app, "principal", WebviewUrl::External(endereco))
                .title("Atalaia")
                .inner_size(1280.0, 820.0)
                .min_inner_size(640.0, 480.0)
                .initialization_script(INJETAR)
                .on_navigation(move |url| {
                    if permitido(url) {
                        return true;
                    }
                    // Fora da Wikimedia: abre no navegador padrão
                    let _ = fora.opener().open_url(url.as_str(), None::<&str>);
                    false
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Atalaia");
}

#[cfg(test)]
mod testes {
    use super::*;

    fn url(s: &str) -> Url {
        s.parse().unwrap()
    }

    #[test]
    fn navega_so_pela_wikimedia() {
        assert!(permitido(&url(ENDERECO)));
        assert!(permitido(&url("https://pt.m.wikipedia.org/wiki/Brasil")));
        assert!(permitido(&url("https://auth.wikimedia.org/ptwiki/wiki/Especial:Entrar")));
        assert!(permitido(&url("https://www.wikidata.org/wiki/Q155")));
        assert!(!permitido(&url("https://exemplo.com/")));
        assert!(!permitido(&url("https://wikipedia.org.exemplo.com/")));
        assert!(!permitido(&url("http://pt.wikipedia.org/")));
        assert!(!permitido(&url("file:///etc/passwd")));
    }
}

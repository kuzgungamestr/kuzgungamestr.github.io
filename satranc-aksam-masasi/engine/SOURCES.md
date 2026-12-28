# Stockfish 19 Lite single-thread — unmodified worker
- Package stockfish@19.0.2 from https://registry.npmjs.org/stockfish/-/stockfish-19.0.2.tgz
- Corresponding source and build scripts: https://github.com/nmrugg/stockfish.js/tree/6ab3d63f7fe06d609b113f1caff2eac039542843 (tag v19.0.2). Engine source https://github.com/official-stockfish/Stockfish. The nmrugg source tree includes the browser port, engine sources and build process for this exact release.
- License: GNU GPL version 3, see COPYING.txt. The two engine binaries are copied without modification. Original game code communicates with a separate engine worker via standard UCI text messages; no engine binary is loaded during a ranked game. 
- Package shasum da072f6e74474a29e980e210e50cd1fd9d26098e.
- JS SHA-256 2ecba87750dc4dbd47085c1975610980f0cedba87ebab2e47a91f43ba5c3404c
- WASM SHA-256 ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de
- Ship the license and exact corresponding source pointer with the engine. Build instructions and required NNUE files are in that exact source release.

# Discussions y comentarios

Rutas autenticadas bajo `/api`: `GET/POST /posts`, `GET/PATCH/DELETE /posts/:id`, `PUT/DELETE /posts/:id/like`, `PUT /posts/:id/accepted-answer`, `GET/POST /posts/:id/comments`, `DELETE /comments/:id`.

POST/PATCH post reciben `{title,content,category,tags}`. Categorías: SEISMOLOGY, HYDROACOUSTICS, INFRASOUND, RADIONUCLIDE, SOFTWARE_IT, DATA_ANALYSIS, TRAINING, GENERAL. Tags normalizados a minúsculas, únicos, máximo 10 de 40 caracteres. La búsqueda GET admite `q`, `category`, `tag`, `sort=recent|popular`, `page` (1–10000), `limit` (1–50). Respuesta `{items,total,page,limit}` con conteos reales y `likedByMe`.

Comentario recibe `{content,parentId?}`; padre debe pertenecer al mismo post. DELETE elimina también respuestas descendientes, con confirmación explícita en frontend. Solo autor o ADMIN modifican/eliminan posts o eliminan sus comentarios. ADMIN no puede aceptar respuestas ajenas: `PUT accepted-answer` recibe `{commentId}` o `{commentId:null}` y exige autor del post y comentario de esa discusión. La FK limpia la aceptación si se elimina el comentario. Un campo de aceptación por post impide múltiples respuestas aceptadas simultáneas.

Modelos: Post → User, Comment → Post/User/Comment padre, PostLike → Post/User (PK compuesta que evita likes duplicados), Post.acceptedAnswerId → Comment. Contenido de texto plano renderizado por interpolación Angular. Los datos de autor publicados son ID, nombre y avatar; no correo ni hash.

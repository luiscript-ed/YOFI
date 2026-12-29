import psycopg2
import os


def criar_notificacao(usuario_id, titulo, mensagem):

    conn = psycopg2.connect(
        os.getenv("DATABASE_URL")
    )

    try:
        with conn.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO notificacoes
                (usuario_id, titulo, mensagem, data)

                VALUES (%s, %s, %s, NOW())
                """,
                (
                    usuario_id,
                    titulo,
                    mensagem
                )
            )

        conn.commit()

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()
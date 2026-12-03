\getenv app_user DATABASE_USER
\getenv app_password DATABASE_PASSWORD
\getenv app_database DATABASE_NAME

CREATE ROLE :"app_user" LOGIN PASSWORD :'app_password';
CREATE DATABASE :"app_database" OWNER :"app_user";
SELECT format('CREATE DATABASE %I OWNER %I', :'app_database' || '_test', :'app_user') \gexec

-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: biblioteca_conectada
-- ------------------------------------------------------
-- Server version	8.0.42

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `chave`
--

DROP TABLE IF EXISTS `chave`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chave` (
  `id_chave` int NOT NULL AUTO_INCREMENT,
  `numero` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `identificacao_armario` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descricao_abertura` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `situacao` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_chave`),
  UNIQUE KEY `numero` (`numero`),
  UNIQUE KEY `identificacao_armario` (`identificacao_armario`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `documento_usuario`
--

DROP TABLE IF EXISTS `documento_usuario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `documento_usuario` (
  `id_documento` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `nome_arquivo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `caminho_arquivo` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_documento`),
  KEY `id_usuario` (`id_usuario`),
  CONSTRAINT `documento_usuario_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `movimentacao`
--

DROP TABLE IF EXISTS `movimentacao`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movimentacao` (
  `id_movimentacao` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `id_chave` int NOT NULL,
  `id_operador_emp` int NOT NULL,
  `id_operador_devo` int DEFAULT NULL,
  `data_emp` date NOT NULL,
  `hora_entrada` time NOT NULL,
  `data_devolucao` date DEFAULT NULL,
  `hora_saida` time DEFAULT NULL,
  `devolucao_atrasada` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id_movimentacao`),
  KEY `id_usuario` (`id_usuario`),
  KEY `id_chave` (`id_chave`),
  KEY `id_operador_emp` (`id_operador_emp`),
  KEY `id_operador_devo` (`id_operador_devo`),
  CONSTRAINT `movimentacao_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`),
  CONSTRAINT `movimentacao_ibfk_2` FOREIGN KEY (`id_chave`) REFERENCES `chave` (`id_chave`),
  CONSTRAINT `movimentacao_ibfk_3` FOREIGN KEY (`id_operador_emp`) REFERENCES `operador` (`id_operador`),
  CONSTRAINT `movimentacao_ibfk_4` FOREIGN KEY (`id_operador_devo`) REFERENCES `operador` (`id_operador`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `operador`
--

DROP TABLE IF EXISTS `operador`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `operador` (
  `id_operador` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `usuario` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `senha_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status_operador` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Ativo',
  `perfil_acesso` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'OPERADOR',
  PRIMARY KEY (`id_operador`),
  UNIQUE KEY `usuario` (`usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `usuario`
--

DROP TABLE IF EXISTS `usuario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuario` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cpf_cgu` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_vinculo` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cod_barras` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_institucional` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_contato` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `curso` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `comprovante_matricula_conferido` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `cpf_cgu` (`cpf_cgu`),
  UNIQUE KEY `cod_barras` (`cod_barras`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:01:28

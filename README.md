# Parking Petri Net Simulation

Application web développée avec Next.js permettant de simuler un système de gestion de parking basé sur les réseaux de Pétri.

## Présentation

Ce projet académique de Master 1 vise à modéliser et simuler le fonctionnement d’un parking à l’aide des réseaux de Pétri.

L’objectif est de représenter les états (places) et les transitions (événements) d’un système de gestion de parking, afin d’analyser son comportement dynamique.

## Fonctionnalités

* Simulation d’un système de parking
* Modélisation avec réseaux de Pétri
* Gestion des places disponibles
* Gestion des véhicules entrants et sortants
* Visualisation des transitions en temps réel
* Interface interactive
* Simulation dynamique sans backend

## Modèle utilisé

Le système est basé sur les concepts suivants :

* **Places** : représentent les états (places de parking disponibles ou occupées)
* **Transitions** : représentent les événements (entrée/sortie de véhicule)
* **Jetons (tokens)** : représentent les voitures dans le système

## Technologies utilisées

* Next.js
* React
* JavaScript
* HTML / CSS

## Installation

### 1. Cloner le projet

```bash id="inst1"
git clone https://github.com/ConstantAndriamirado/parking-petri-simulation.git
```

### 2. Installer les dépendances

```bash id="inst2"
npm install
```

### 3. Lancer le projet

```bash id="inst3"
npm run dev
```

## Objectifs pédagogiques

* Comprendre les réseaux de Pétri
* Modéliser un système réel (parking)
* Simuler des états concurrents
* Visualiser les transitions dynamiques
* Appliquer les concepts de système distribué

## Améliorations possibles

* Ajout de capteurs de parking en temps réel
* Simulation multi-parkings
* Ajout d’un backend (gestion persistante)
* Export des résultats de simulation
* Animation avancée des transitions
* Interface 3D

## Contexte académique

Projet réalisé en Master 1 dans le cadre du module de Réseaux de Pétri (RDP), visant à simuler un système réel sans backend.

## Auteur

Constant Andriamirado

GitHub : https://github.com/ConstantAndriamirado
